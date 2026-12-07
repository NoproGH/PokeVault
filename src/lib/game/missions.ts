import "server-only";
import { all, get, run, transaction } from "../db";
import type {
  CollectionStats,
  MissionRequirement,
  MissionRow,
  MissionView,
  Rarity,
} from "../types";
import { getCollectionStats, RARITY_ORDER, rarityIndex } from "./stats";
import { grantXp, GameError } from "./economy";
import { todayKey } from "../time";

type MissionDb = {
  id: string;
  title: string;
  description: string;
  requirement: string;
  reward_coins: number;
  reward_xp: number;
  frequency: MissionRow["frequency"];
  category: string;
  icon: string;
  target: number;
  sort_order: number;
};

function mapMission(row: MissionDb): MissionRow {
  let requirement: MissionRequirement = { type: "distinct_cards", target: row.target };
  try {
    requirement = JSON.parse(row.requirement) as MissionRequirement;
  } catch {
    /* keep fallback */
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    requirement,
    rewardCoins: row.reward_coins,
    rewardXp: row.reward_xp,
    frequency: row.frequency,
    category: row.category,
    icon: row.icon,
    target: row.target,
    sortOrder: row.sort_order,
  };
}

function countAtLeast(stats: CollectionStats, rarity: Rarity): number {
  const min = rarityIndex(rarity);
  if (min < 0) return 0;
  let count = 0;
  for (const r of RARITY_ORDER) {
    if (rarityIndex(r) >= min) count += stats.cardsByRarity[r] ?? 0;
  }
  return count;
}

export function computeProgress(
  requirement: MissionRequirement,
  stats: CollectionStats,
): number {
  switch (requirement.type) {
    case "daily_openings":
      return stats.todayOpenings;
    case "daily_new_pokemon":
      return stats.todayNewPokemon;
    case "daily_type_cards":
      return stats.todayTypeCards[requirement.typeSlug] ?? 0;
    case "daily_cards":
      return stats.todayCards;
    case "type_cards":
      return stats.cardsByType[requirement.typeSlug] ?? 0;
    case "distinct_pokemon":
      return stats.distinctPokemon;
    case "distinct_cards":
      return stats.distinctCards;
    case "rarity_at_least":
      return countAtLeast(stats, requirement.rarity);
    case "complete_set":
      return stats.completeSets;
    case "generation_pokemon":
      return stats.pokemonByGeneration[requirement.generation] ?? 0;
    case "boosters_total":
      return stats.boostersOpened;
    case "level":
      return stats.level;
    case "daily_streak":
      return stats.dailyStreak;
    default:
      return 0;
  }
}

/**
 * Recalcule la progression de toutes les missions du joueur.
 * À appeler après toute action qui fait évoluer la collection.
 * Retourne les identifiants des missions nouvellement terminées.
 */
export function syncMissions(userId: string): string[] {
  const missions = all<MissionDb>("SELECT * FROM missions");
  const stats = getCollectionStats(userId);
  const day = todayKey();
  const now = new Date().toISOString();
  const newlyCompleted: string[] = [];

  // Les missions quotidiennes non réclamées expirent à minuit.
  run(
    "DELETE FROM user_missions WHERE user_id = ? AND period_key != 'all' AND period_key != ?",
    userId,
    day,
  );

  for (const row of missions) {
    const mission = mapMission(row);
    const periodKey = mission.frequency === "daily" ? day : "all";
    const progress = Math.max(
      0,
      Math.min(mission.target, computeProgress(mission.requirement, stats)),
    );
    const existing = get<{ completed_at: string | null; claimed_at: string | null }>(
      "SELECT completed_at, claimed_at FROM user_missions WHERE user_id = ? AND mission_id = ? AND period_key = ?",
      userId,
      mission.id,
      periodKey,
    );
    const completedAt = progress >= mission.target ? (existing?.completed_at ?? now) : null;
    run(
      `INSERT INTO user_missions (user_id, mission_id, period_key, progress, target, completed_at, claimed_at)
       VALUES (?,?,?,?,?,?,NULL)
       ON CONFLICT(user_id, mission_id, period_key) DO UPDATE SET
         progress = MAX(user_missions.progress, excluded.progress),
         target = excluded.target,
         completed_at = COALESCE(user_missions.completed_at, excluded.completed_at)`,
      userId,
      mission.id,
      periodKey,
      progress,
      mission.target,
      completedAt,
    );
    if (completedAt && !existing?.completed_at) newlyCompleted.push(mission.id);
  }
  return newlyCompleted;
}

export function getMissions(userId: string): MissionView[] {
  const missions = all<MissionDb>("SELECT * FROM missions ORDER BY frequency, sort_order");
  const day = todayKey();
  const userMissions = all<{
    mission_id: string;
    period_key: string;
    progress: number;
    completed_at: string | null;
    claimed_at: string | null;
  }>("SELECT mission_id, period_key, progress, completed_at, claimed_at FROM user_missions WHERE user_id = ?", userId);
  const map = new Map(userMissions.map((m) => [`${m.mission_id}:${m.period_key}`, m]));

  return missions.map((row) => {
    const mission = mapMission(row);
    const periodKey = mission.frequency === "daily" ? day : "all";
    const um = map.get(`${mission.id}:${periodKey}`);
    const progress = um?.progress ?? 0;
    return {
      ...mission,
      progress,
      completed: Boolean(um?.completed_at) || progress >= mission.target,
      claimed: Boolean(um?.claimed_at),
      periodKey,
    };
  });
}

export function claimMission(userId: string, missionId: string) {
  return transaction(() => {
    syncMissions(userId);
    const row = get<{
      id: string;
      title: string;
      reward_coins: number;
      reward_xp: number;
      frequency: string;
      target: number;
      progress: number;
      claimed_at: string | null;
      period_key: string;
    }>(
      `SELECT m.id, m.title, m.reward_coins, m.reward_xp, m.frequency, m.target,
              um.progress, um.claimed_at, um.period_key
       FROM missions m
       JOIN user_missions um ON um.mission_id = m.id
       WHERE m.id = ? AND um.user_id = ?
         AND um.period_key = CASE WHEN m.frequency = 'daily' THEN ? ELSE 'all' END
       LIMIT 1`,
      missionId,
      userId,
      todayKey(),
    );
    if (!row) throw new GameError("Mission introuvable.", "NO_MISSION", 404);
    if (row.claimed_at) {
      throw new GameError("Récompense déjà récupérée.", "ALREADY_CLAIMED", 409);
    }
    if (row.progress < row.target) {
      throw new GameError("Cette mission n'est pas terminée.", "NOT_COMPLETE", 409);
    }
    const now = new Date().toISOString();
    run(
      "UPDATE user_missions SET claimed_at = ? WHERE user_id = ? AND mission_id = ? AND period_key = ?",
      now,
      userId,
      missionId,
      row.period_key,
    );
    run("UPDATE users SET pokecoins = pokecoins + ? WHERE id = ?", row.reward_coins, userId);
    const xp = grantXp(userId, row.reward_xp);
    run(
      `INSERT INTO reward_history (user_id, kind, label, coins, xp, created_at)
       VALUES (?, 'mission', ?, ?, ?, ?)`,
      userId,
      row.title,
      row.reward_coins,
      row.reward_xp,
      now,
    );
    const balance =
      get<{ pokecoins: number }>("SELECT pokecoins FROM users WHERE id = ?", userId)
        ?.pokecoins ?? 0;
    return {
      coins: row.reward_coins,
      xp: row.reward_xp,
      balance,
      level: xp.level,
      experience: xp.experience,
      levelUps: xp.levelUps,
    };
  });
}

export function claimableCount(userId: string): number {
  const row = get<{ count: number }>(
    `SELECT COUNT(*) AS count FROM user_missions um
     JOIN missions m ON m.id = um.mission_id
     WHERE um.user_id = ? AND um.claimed_at IS NULL AND um.progress >= um.target
       AND (um.period_key = 'all' OR um.period_key = ?)`,
    userId,
    todayKey(),
  );
  return row?.count ?? 0;
}

import "server-only";
import { all, get, getConfig, run } from "../db";
import type { CollectionStats, Rarity } from "../types";
import { startOfTodayIso, todayKey } from "../time";

export const RARITY_ORDER: Rarity[] = [
  "common",
  "uncommon",
  "rare",
  "double_rare",
  "ultra_rare",
  "illustration_rare",
  "illustration_speciale",
  "secrete",
];

export function rarityIndex(rarity: string): number {
  return RARITY_ORDER.indexOf(rarity as Rarity);
}

type OwnedRow = {
  quantity: number;
  first_obtained_at: string;
  rarity: Rarity;
  set_id: string;
  pokemon_id: number;
  types: string;
  generation: number;
};

export function getCollectionStats(userId: string): CollectionStats {
  const user = get<{ level: number; boosters_opened: number }>(
    "SELECT level, boosters_opened FROM users WHERE id = ?",
    userId,
  );
  const owned = all<OwnedRow>(
    `SELECT uc.quantity, uc.first_obtained_at, c.rarity, c.set_id, c.pokemon_id,
            p.types, p.generation
     FROM user_cards uc
     JOIN cards c ON c.id = uc.card_id
     JOIN pokemon p ON p.id = c.pokemon_id
     WHERE uc.user_id = ?`,
    userId,
  );

  const cardsByType: Record<string, number> = {};
  const cardsByRarity: Record<string, number> = {};
  const pokemonByGeneration: Record<number, number> = {};
  const pokemonSet = new Set<number>();
  const pokemonGenerationSeen = new Set<string>();
  let totalCards = 0;

  for (const row of owned) {
    totalCards += row.quantity;
    cardsByRarity[row.rarity] = (cardsByRarity[row.rarity] ?? 0) + 1;
    pokemonSet.add(row.pokemon_id);
    let types: { slug: string }[] = [];
    try {
      types = JSON.parse(row.types);
    } catch {
      types = [];
    }
    for (const t of types) {
      cardsByType[t.slug] = (cardsByType[t.slug] ?? 0) + 1;
    }
    const generationKey = `${row.generation}:${row.pokemon_id}`;
    if (!pokemonGenerationSeen.has(generationKey)) {
      pokemonGenerationSeen.add(generationKey);
      pokemonByGeneration[row.generation] = (pokemonByGeneration[row.generation] ?? 0) + 1;
    }
  }

  const setRows = all<{ id: string; name: string; code: string; total: number; owned: number }>(
    `SELECT s.id, s.name, s.code,
            COUNT(c.id) AS total,
            COUNT(uc.card_id) AS owned
     FROM booster_sets s
     JOIN cards c ON c.set_id = s.id
     LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
     GROUP BY s.id
     ORDER BY s.sort_order`,
    userId,
  );

  const setProgress = setRows.map((row) => ({
    setId: row.id,
    name: row.name,
    code: row.code,
    owned: row.owned,
    total: row.total,
    percent: row.total ? Math.round((row.owned / row.total) * 100) : 0,
  }));

  const start = startOfTodayIso();

  const todayOpenings =
    get<{ count: number }>(
      "SELECT COUNT(*) AS count FROM booster_openings WHERE user_id = ? AND opened_at >= ?",
      userId,
      start,
    )?.count ?? 0;

  const todayNewPokemon =
    get<{ count: number }>(
      "SELECT COUNT(*) AS count FROM user_cards WHERE user_id = ? AND first_obtained_at >= ?",
      userId,
      start,
    )?.count ?? 0;

  const todayCards =
    get<{ count: number }>(
      `SELECT COUNT(*) AS count FROM booster_rewards r
       JOIN booster_openings o ON o.id = r.opening_id
       WHERE o.user_id = ? AND o.opened_at >= ?`,
      userId,
      start,
    )?.count ?? 0;

  const todayTypeRows = all<{ types: string }>(
    `SELECT DISTINCT p.types FROM booster_rewards r
     JOIN booster_openings o ON o.id = r.opening_id
     JOIN cards c ON c.id = r.card_id
     JOIN pokemon p ON p.id = c.pokemon_id
     WHERE o.user_id = ? AND o.opened_at >= ?`,
    userId,
    start,
  );
  const todayTypeCards: Record<string, number> = {};
  for (const row of todayTypeRows) {
    let types: { slug: string }[] = [];
    try {
      types = JSON.parse(row.types);
    } catch {
      types = [];
    }
    for (const t of types) todayTypeCards[t.slug] = (todayTypeCards[t.slug] ?? 0) + 1;
  }

  const streak =
    get<{ streak: number }>(
      "SELECT MAX(streak) AS streak FROM daily_logins WHERE user_id = ?",
      userId,
    )?.streak ?? 0;

  return {
    distinctCards: owned.length,
    totalCards,
    distinctPokemon: pokemonSet.size,
    boostersOpened: user?.boosters_opened ?? 0,
    level: user?.level ?? 1,
    dailyStreak: streak,
    cardsByType,
    cardsByRarity,
    pokemonByGeneration,
    setProgress,
    completeSets: setProgress.filter((s) => s.total > 0 && s.owned >= s.total).length,
    todayOpenings,
    todayNewPokemon,
    todayCards,
    todayTypeCards,
  };
}

export function countAtLeastRarity(userId: string, rarity: Rarity): number {
  const min = rarityIndex(rarity);
  if (min < 0) return 0;
  const rows = all<{ rarity: Rarity }>(
    `SELECT c.rarity FROM user_cards uc JOIN cards c ON c.id = uc.card_id WHERE uc.user_id = ?`,
    userId,
  );
  return rows.filter((r) => rarityIndex(r.rarity) >= min).length;
}

export function dailyClaimedToday(userId: string): boolean {
  const row = get<{ day: string }>(
    "SELECT day FROM daily_logins WHERE user_id = ? AND day = ?",
    userId,
    todayKey(),
  );
  return Boolean(row);
}

export function getPityConfig() {
  return getConfig("pity", {
    threshold: 8,
    hardPity: 20,
    step: 0.16,
    minRarity: "double_rare" as Rarity,
    enabled: true,
  });
}

export function getEconomyConfig() {
  return getConfig("economy", {
    startingCoins: 800,
    xpPerBooster: 25,
    xpPerNewCard: 12,
    dailyBaseCoins: 100,
    dailyStreakBonus: 25,
    dailyMaxCoins: 325,
    boosterXp: 25,
  });
}

export function markSeen(userId: string) {
  run("UPDATE users SET last_seen_at = ? WHERE id = ?", new Date().toISOString(), userId);
}

import "server-only";
import { get, run, transaction } from "../db";
import { getEconomyConfig, dailyClaimedToday } from "./stats";
import { todayKey } from "../time";

export class GameError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = "GAME_ERROR", status = 400) {
    super(message);
    this.name = "GameError";
    this.code = code;
    this.status = status;
  }
}

export function xpThreshold(level: number): number {
  return 250 + (level - 1) * 110;
}

type UserXpRow = { level: number; experience: number; pokecoins: number };

export function grantXp(userId: string, amount: number) {
  const row = get<UserXpRow>(
    "SELECT level, experience, pokecoins FROM users WHERE id = ?",
    userId,
  );
  if (!row) throw new GameError("Joueur introuvable.", "NO_USER", 404);
  let level = row.level;
  let xp = row.experience + Math.max(0, Math.round(amount));
  let levelUps = 0;
  while (xp >= xpThreshold(level) && levelUps < 200) {
    xp -= xpThreshold(level);
    level += 1;
    levelUps += 1;
  }
  const bonusCoins = levelUps * 50;
  run(
    "UPDATE users SET level = ?, experience = ?, pokecoins = pokecoins + ? WHERE id = ?",
    level,
    xp,
    bonusCoins,
    userId,
  );
  if (levelUps > 0) {
    run(
      `INSERT INTO reward_history (user_id, kind, label, coins, xp, created_at)
       VALUES (?, 'level', ?, ?, 0, ?)`,
      userId,
      `Niveau ${level} atteint`,
      bonusCoins,
      new Date().toISOString(),
    );
  }
  return { level, experience: xp, levelUps, bonusCoins };
}

export type DailyStatus = {
  claimedToday: boolean;
  streak: number;
  nextStreak: number;
  reward: number;
  bestStreak: number;
};

export function getDailyStatus(userId: string): DailyStatus {
  const cfg = getEconomyConfig();
  const best =
    get<{ streak: number }>(
      "SELECT MAX(streak) AS streak FROM daily_logins WHERE user_id = ?",
      userId,
    )?.streak ?? 0;
  const yesterday = get<{ streak: number }>(
    "SELECT streak FROM daily_logins WHERE user_id = ? AND day = ?",
    userId,
    todayKey(-1),
  );
  const today = get<{ streak: number }>(
    "SELECT streak FROM daily_logins WHERE user_id = ? AND day = ?",
    userId,
    todayKey(),
  );
  const nextStreak = today?.streak ?? (yesterday ? yesterday.streak + 1 : 1);
  const reward = Math.min(
    cfg.dailyMaxCoins,
    cfg.dailyBaseCoins + (nextStreak - 1) * cfg.dailyStreakBonus,
  );
  return {
    claimedToday: Boolean(today),
    streak: today?.streak ?? yesterday?.streak ?? 0,
    nextStreak,
    reward,
    bestStreak: best,
  };
}

export function claimDaily(userId: string) {
  return transaction(() => {
    if (dailyClaimedToday(userId)) {
      throw new GameError("Récompense déjà récupérée aujourd'hui.", "ALREADY_CLAIMED", 409);
    }
    const cfg = getEconomyConfig();
    const yesterday = get<{ streak: number }>(
      "SELECT streak FROM daily_logins WHERE user_id = ? AND day = ?",
      userId,
      todayKey(-1),
    );
    const streak = yesterday ? yesterday.streak + 1 : 1;
    const coins = Math.min(
      cfg.dailyMaxCoins,
      cfg.dailyBaseCoins + (streak - 1) * cfg.dailyStreakBonus,
    );
    const now = new Date().toISOString();
    run(
      "INSERT INTO daily_logins (user_id, day, streak, coins, claimed_at) VALUES (?,?,?,?,?)",
      userId,
      todayKey(),
      streak,
      coins,
      now,
    );
    run("UPDATE users SET pokecoins = pokecoins + ? WHERE id = ?", coins, userId);
    grantXp(userId, 30);
    run(
      `INSERT INTO reward_history (user_id, kind, label, coins, xp, created_at)
       VALUES (?, 'daily', ?, ?, 30, ?)`,
      userId,
      `Connexion quotidienne — série de ${streak} jour${streak > 1 ? "s" : ""}`,
      coins,
      now,
    );
    const user = get<UserXpRow & { level: number; experience: number; pokecoins: number }>(
      "SELECT level, experience, pokecoins FROM users WHERE id = ?",
      userId,
    );
    return {
      coins,
      streak,
      level: user?.level ?? 1,
      experience: user?.experience ?? 0,
      balance: user?.pokecoins ?? 0,
    };
  });
}

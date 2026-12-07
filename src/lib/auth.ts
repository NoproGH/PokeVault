import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { all, get, run, transaction } from "./db";
import type { User } from "./types";

export const SESSION_COOKIE = "pv_session";
const SESSION_DAYS = 30;

type UserRow = {
  id: string;
  username: string;
  password_hash: string;
  avatar: string;
  level: number;
  experience: number;
  pokecoins: number;
  is_admin: number;
  favorite_card_id: string | null;
  boosters_opened: number;
  pity_counter: number;
  new_cards_total: number;
  created_at: string;
  last_seen_at: string;
  settings: string;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

export function toUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    avatar: row.avatar,
    level: row.level,
    experience: row.experience,
    pokecoins: row.pokecoins,
    isAdmin: row.is_admin === 1,
    favoriteCardId: row.favorite_card_id,
    boostersOpened: row.boosters_opened,
    pityCounter: row.pity_counter,
    newCardsTotal: row.new_cards_total,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    settings: safeJson(row.settings),
  };
}

function safeJson(value: string): Record<string, unknown> {
  try {
    return JSON.parse(value) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function findUserById(id: string): User | null {
  const row = get<UserRow>("SELECT * FROM users WHERE id = ?", id);
  return row ? toUser(row) : null;
}

export function findUserByUsername(username: string): UserRow | null {
  return get<UserRow>("SELECT * FROM users WHERE username = ? COLLATE NOCASE", username) ?? null;
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  run(
    "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?,?,?,?)",
    token,
    userId,
    now.toISOString(),
    expires.toISOString(),
  );
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE token = ?", token);
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = get<{ user_id: string; expires_at: string }>(
    "SELECT user_id, expires_at FROM sessions WHERE token = ?",
    token,
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    run("DELETE FROM sessions WHERE token = ?", token);
    return null;
  }
  return findUserById(row.user_id);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}

export function registerUser(input: {
  username: string;
  password: string;
  avatar: string;
}): User {
  const username = input.username.trim();
  if (username.length < 3 || username.length > 20) {
    throw new Error("Le nom doit contenir entre 3 et 20 caractères.");
  }
  if (!/^[\p{L}\p{N}_ -]+$/u.test(username)) {
    throw new Error("Le nom contient des caractères non autorisés.");
  }
  if (input.password.length < 6) {
    throw new Error("Le mot de passe doit contenir au moins 6 caractères.");
  }
  const existing = findUserByUsername(username);
  if (existing) throw new Error("Ce nom de dresseur est déjà pris.");

  const id = `usr_${randomUUID()}`;
  const now = new Date().toISOString();
  run(
    `INSERT INTO users (id, username, password_hash, avatar, level, experience, pokecoins,
      created_at, last_seen_at, settings)
     VALUES (?,?,?,?,1,0,800,?,?,'{}')`,
    id,
    username,
    hashPassword(input.password),
    input.avatar,
    now,
    now,
  );
  const user = findUserById(id);
  if (!user) throw new Error("Création du compte impossible.");
  return user;
}

export function purgeExpiredSessions(): void {
  run("DELETE FROM sessions WHERE expires_at < ?", new Date().toISOString());
}

export function listAvatars(): string[] {
  const rows = all<{ avatar: string }>(
    "SELECT DISTINCT avatar FROM users WHERE avatar IS NOT NULL LIMIT 50",
  );
  return rows.map((r) => r.avatar);
}

export { transaction };

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const globalForDb = globalThis as unknown as { __pvDb?: DatabaseSync };

function open(): DatabaseSync {
  const file =
    process.env.POKEVAULT_DB ?? path.join(process.cwd(), "data", "pokevault.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const database = new DatabaseSync(file);
  // Le délai d'attente doit précéder les autres PRAGMA : au build, plusieurs
  // workers ouvrent la base en parallèle et se disputent brièvement le verrou.
  database.exec("PRAGMA busy_timeout = 5000;");
  try {
    database.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // Le mode WAL est persistant sur le fichier : un autre worker l'a déjà posé.
  }
  database.exec("PRAGMA foreign_keys = ON;");
  const schemaPath = path.join(process.cwd(), "data", "schema.sql");
  if (fs.existsSync(schemaPath)) {
    database.exec(fs.readFileSync(schemaPath, "utf8"));
    // Les bases existantes n'héritent pas des nouvelles colonnes : migration douce.
    const userColumns = database.prepare("PRAGMA table_info(users)").all() as {
      name: string;
    }[];
    if (!userColumns.some((column) => column.name === "is_admin")) {
      database.exec("ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;");
    }
  }
  return database;
}

export const db: DatabaseSync = globalForDb.__pvDb ?? (globalForDb.__pvDb = open());

export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw error;
  }
}

export function all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T[] {
  return db.prepare(sql).all(...(params as never[])) as T[];
}

export function get<T = Record<string, unknown>>(
  sql: string,
  ...params: unknown[]
): T | undefined {
  return db.prepare(sql).get(...(params as never[])) as T | undefined;
}

export function run(sql: string, ...params: unknown[]) {
  return db.prepare(sql).run(...(params as never[]));
}

export function getConfig<T>(key: string, fallback: T): T {
  const row = get<{ value: string }>("SELECT value FROM game_config WHERE key = ?", key);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

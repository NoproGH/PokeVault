-- PokéVault — schéma SQLite
-- Toutes les mutations sensibles (monnaie, récompenses, ouvertures) passent
-- par la couche serveur. La base est locale et peut être remplacée par
-- PostgreSQL/Supabase : les contraintes et index sont compatibles.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id               TEXT PRIMARY KEY,
  username         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash    TEXT NOT NULL,
  avatar           TEXT NOT NULL DEFAULT 'pikachu',
  level            INTEGER NOT NULL DEFAULT 1,
  experience       INTEGER NOT NULL DEFAULT 0,
  pokecoins        INTEGER NOT NULL DEFAULT 600 CHECK (pokecoins >= 0),
  is_admin         INTEGER NOT NULL DEFAULT 0,
  favorite_card_id TEXT,
  boosters_opened  INTEGER NOT NULL DEFAULT 0,
  pity_counter     INTEGER NOT NULL DEFAULT 0,
  new_cards_total  INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL,
  last_seen_at     TEXT NOT NULL,
  settings         TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS pokemon (
  id               INTEGER PRIMARY KEY,
  pokedex_number   INTEGER NOT NULL UNIQUE,
  name_fr          TEXT NOT NULL,
  name_en          TEXT NOT NULL,
  types            TEXT NOT NULL,
  generation       INTEGER NOT NULL,
  region           TEXT NOT NULL,
  artwork_url      TEXT,
  sprite_url       TEXT,
  description      TEXT NOT NULL DEFAULT '',
  genus            TEXT NOT NULL DEFAULT '',
  color            TEXT NOT NULL DEFAULT 'gray',
  height           INTEGER NOT NULL DEFAULT 0,
  weight           INTEGER NOT NULL DEFAULT 0,
  is_legendary     INTEGER NOT NULL DEFAULT 0,
  is_mythical      INTEGER NOT NULL DEFAULT 0,
  evolution_chain  TEXT NOT NULL DEFAULT '[]',
  evolution_stage  INTEGER NOT NULL DEFAULT 0,
  base_experience  INTEGER NOT NULL DEFAULT 0,
  stats            TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_pokemon_generation ON pokemon(generation);
CREATE INDEX IF NOT EXISTS idx_pokemon_name ON pokemon(name_fr);

CREATE TABLE IF NOT EXISTS booster_sets (
  id                  TEXT PRIMARY KEY,
  code                TEXT NOT NULL UNIQUE,
  name                TEXT NOT NULL,
  subtitle            TEXT NOT NULL DEFAULT '',
  description         TEXT NOT NULL DEFAULT '',
  theme               TEXT NOT NULL DEFAULT '',
  accent              TEXT NOT NULL DEFAULT '#8b5cf6',
  accent_2            TEXT NOT NULL DEFAULT '#22d3ee',
  generation          INTEGER NOT NULL DEFAULT 1,
  price               INTEGER NOT NULL DEFAULT 120,
  card_count          INTEGER NOT NULL DEFAULT 5,
  featured_pokemon_id INTEGER REFERENCES pokemon(id),
  cover_pokemon_ids   TEXT NOT NULL DEFAULT '[]',
  slot_config         TEXT NOT NULL DEFAULT '[]',
  rarity_weights      TEXT NOT NULL DEFAULT '{}',
  active              INTEGER NOT NULL DEFAULT 1,
  sort_order          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS booster_pokemon (
  booster_id TEXT NOT NULL REFERENCES booster_sets(id) ON DELETE CASCADE,
  pokemon_id INTEGER NOT NULL REFERENCES pokemon(id) ON DELETE CASCADE,
  weight     REAL NOT NULL DEFAULT 100,
  rarity     TEXT NOT NULL DEFAULT 'common',
  PRIMARY KEY (booster_id, pokemon_id)
);
CREATE INDEX IF NOT EXISTS idx_booster_pokemon_booster ON booster_pokemon(booster_id);

CREATE TABLE IF NOT EXISTS cards (
  id             TEXT PRIMARY KEY,
  pokemon_id     INTEGER NOT NULL REFERENCES pokemon(id) ON DELETE CASCADE,
  set_id         TEXT NOT NULL REFERENCES booster_sets(id) ON DELETE CASCADE,
  rarity         TEXT NOT NULL,
  variant        TEXT NOT NULL DEFAULT 'standard',
  card_number    INTEGER NOT NULL,
  set_total      INTEGER NOT NULL,
  artwork_style  TEXT NOT NULL DEFAULT 'classic',
  sort_index     INTEGER NOT NULL DEFAULT 0,
  UNIQUE (set_id, pokemon_id, rarity, variant)
);
CREATE INDEX IF NOT EXISTS idx_cards_set ON cards(set_id);
CREATE INDEX IF NOT EXISTS idx_cards_rarity ON cards(rarity);
CREATE INDEX IF NOT EXISTS idx_cards_pokemon ON cards(pokemon_id);

CREATE TABLE IF NOT EXISTS user_cards (
  user_id           TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id           TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  quantity          INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  first_obtained_at TEXT NOT NULL,
  last_obtained_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, card_id)
);
CREATE INDEX IF NOT EXISTS idx_user_cards_user ON user_cards(user_id);

CREATE TABLE IF NOT EXISTS booster_openings (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booster_id  TEXT NOT NULL REFERENCES booster_sets(id),
  opened_at   TEXT NOT NULL,
  request_id  TEXT NOT NULL UNIQUE,
  cost        INTEGER NOT NULL,
  pity_before INTEGER NOT NULL DEFAULT 0,
  pity_after  INTEGER NOT NULL DEFAULT 0,
  new_count   INTEGER NOT NULL DEFAULT 0,
  card_count  INTEGER NOT NULL DEFAULT 5,
  quick_mode  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_openings_user ON booster_openings(user_id, opened_at);

CREATE TABLE IF NOT EXISTS booster_rewards (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  opening_id TEXT NOT NULL REFERENCES booster_openings(id) ON DELETE CASCADE,
  card_id    TEXT NOT NULL REFERENCES cards(id),
  position   INTEGER NOT NULL,
  is_new     INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_rewards_opening ON booster_rewards(opening_id);

CREATE TABLE IF NOT EXISTS missions (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  requirement  TEXT NOT NULL,
  reward_coins INTEGER NOT NULL DEFAULT 0,
  reward_xp    INTEGER NOT NULL DEFAULT 0,
  frequency    TEXT NOT NULL DEFAULT 'daily',
  category     TEXT NOT NULL DEFAULT 'daily',
  icon         TEXT NOT NULL DEFAULT 'sparkles',
  target       INTEGER NOT NULL DEFAULT 1,
  sort_order   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_missions (
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id   TEXT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  period_key   TEXT NOT NULL DEFAULT 'all',
  progress     INTEGER NOT NULL DEFAULT 0,
  target       INTEGER NOT NULL DEFAULT 1,
  completed_at TEXT,
  claimed_at   TEXT,
  PRIMARY KEY (user_id, mission_id, period_key)
);
CREATE INDEX IF NOT EXISTS idx_user_missions_user ON user_missions(user_id);

CREATE TABLE IF NOT EXISTS reward_history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,
  label      TEXT NOT NULL,
  coins      INTEGER NOT NULL DEFAULT 0,
  xp         INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reward_history_user ON reward_history(user_id, created_at);

CREATE TABLE IF NOT EXISTS daily_logins (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day        TEXT NOT NULL,
  streak     INTEGER NOT NULL DEFAULT 1,
  coins      INTEGER NOT NULL DEFAULT 0,
  claimed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS game_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

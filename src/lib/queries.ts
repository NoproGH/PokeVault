import "server-only";
import { all, get } from "./db";
import {
  loadPokemonMap,
  mapCard,
  mapPokemon,
  mapSet,
  type CardRowDb,
  type PokemonRow,
  type SetRowDb,
} from "./mappers";
import type { BoosterSet, CardView, Pokemon, Rarity } from "./types";

export type SetSummary = BoosterSet & {
  featured: Pokemon | null;
  owned: number;
  percent: number;
};

const SET_SELECT = `
  SELECT s.*,
    (SELECT COUNT(*) FROM cards c WHERE c.set_id = s.id) AS card_total,
    (SELECT COUNT(*) FROM booster_pokemon bp WHERE bp.booster_id = s.id) AS pool_size
  FROM booster_sets s
`;

export function getSets(userId?: string | null): SetSummary[] {
  const rows = all<SetRowDb & { owned: number }>(
    `SELECT s.*,
      (SELECT COUNT(*) FROM cards c WHERE c.set_id = s.id) AS card_total,
      (SELECT COUNT(*) FROM booster_pokemon bp WHERE bp.booster_id = s.id) AS pool_size,
      (SELECT COUNT(*) FROM user_cards uc JOIN cards c2 ON c2.id = uc.card_id
        WHERE uc.user_id = ? AND c2.set_id = s.id) AS owned
     FROM booster_sets s
     WHERE s.active = 1
     ORDER BY s.sort_order`,
    userId ?? "__none__",
  );
  const pokemon = loadPokemonMap();
  return rows.map((row) => {
    const set = mapSet(row);
    const owned = row.owned ?? 0;
    return {
      ...set,
      featured: set.featuredPokemonId ? pokemon.get(set.featuredPokemonId) ?? null : null,
      owned,
      percent: set.cardTotal ? Math.round((owned / set.cardTotal) * 100) : 0,
    };
  });
}

export function getSet(setId: string, userId?: string | null): SetSummary | null {
  const row = get<SetRowDb & { owned: number }>(
    `SELECT s.*,
      (SELECT COUNT(*) FROM cards c WHERE c.set_id = s.id) AS card_total,
      (SELECT COUNT(*) FROM booster_pokemon bp WHERE bp.booster_id = s.id) AS pool_size,
      (SELECT COUNT(*) FROM user_cards uc JOIN cards c2 ON c2.id = uc.card_id
        WHERE uc.user_id = ? AND c2.set_id = s.id) AS owned
     FROM booster_sets s WHERE s.id = ?`,
    userId ?? "__none__",
    setId,
  );
  if (!row) return null;
  const set = mapSet(row);
  const pokemon = loadPokemonMap();
  return {
    ...set,
    featured: set.featuredPokemonId ? pokemon.get(set.featuredPokemonId) ?? null : null,
    owned: row.owned ?? 0,
    percent: set.cardTotal ? Math.round(((row.owned ?? 0) / set.cardTotal) * 100) : 0,
  };
}

export function getSetCards(setId: string, userId?: string | null): CardView[] {
  const pokemon = loadPokemonMap();
  const rows = all<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM cards c
     LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
     WHERE c.set_id = ?
     ORDER BY c.sort_index`,
    userId ?? "__none__",
    setId,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? mapCard(row, p) : null;
    })
    .filter((c): c is CardView => Boolean(c));
}

export function getAllCards(userId: string): CardView[] {
  const pokemon = loadPokemonMap();
  const rows = all<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM cards c
     LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
     ORDER BY c.set_id, c.sort_index`,
    userId,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? mapCard(row, p) : null;
    })
    .filter((c): c is CardView => Boolean(c));
}

export function getSetPool(setId: string): (Pokemon & { weight: number; rarity: Rarity })[] {
  const pokemon = loadPokemonMap();
  const rows = all<{ pokemon_id: number; weight: number; rarity: Rarity }>(
    "SELECT pokemon_id, weight, rarity FROM booster_pokemon WHERE booster_id = ? ORDER BY pokemon_id",
    setId,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? { ...p, weight: row.weight, rarity: row.rarity } : null;
    })
    .filter((p): p is Pokemon & { weight: number; rarity: Rarity } => Boolean(p));
}

export function getUserCards(userId: string): CardView[] {
  const pokemon = loadPokemonMap();
  const rows = all<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM user_cards uc JOIN cards c ON c.id = uc.card_id
     WHERE uc.user_id = ?
     ORDER BY uc.first_obtained_at DESC`,
    userId,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? mapCard(row, p) : null;
    })
    .filter((c): c is CardView => Boolean(c));
}

export function getRecentCards(userId: string, limit = 8): CardView[] {
  const pokemon = loadPokemonMap();
  const rows = all<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM user_cards uc JOIN cards c ON c.id = uc.card_id
     WHERE uc.user_id = ?
     ORDER BY uc.last_obtained_at DESC, uc.first_obtained_at DESC
     LIMIT ?`,
    userId,
    limit,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? mapCard(row, p) : null;
    })
    .filter((c): c is CardView => Boolean(c));
}

export function getCard(cardId: string, userId?: string | null): CardView | null {
  const pokemon = loadPokemonMap();
  const row = get<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM cards c LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
     WHERE c.id = ?`,
    userId ?? "__none__",
    cardId,
  );
  if (!row) return null;
  const p = pokemon.get(row.pokemon_id);
  return p ? mapCard(row, p) : null;
}

export function getFavoriteCard(userId: string, favoriteCardId: string | null): CardView | null {
  if (favoriteCardId) {
    const card = getCard(favoriteCardId, userId);
    if (card) return card;
  }
  const recent = getRecentCards(userId, 1);
  return recent[0] ?? null;
}

export type PokedexEntry = {
  pokemon: Pokemon;
  discovered: boolean;
  cardCount: number;
  bestRarity: Rarity | null;
  firstObtainedAt: string | null;
};

export function getPokedex(userId: string): PokedexEntry[] {
  const pokemon = loadPokemonMap();
  const rows = all<{
    pokemon_id: number;
    count: number;
    first_obtained_at: string | null;
    rarities: string;
  }>(
    `SELECT c.pokemon_id, COUNT(*) AS count, MIN(uc.first_obtained_at) AS first_obtained_at,
            GROUP_CONCAT(DISTINCT c.rarity) AS rarities
     FROM user_cards uc JOIN cards c ON c.id = uc.card_id
     WHERE uc.user_id = ?
     GROUP BY c.pokemon_id`,
    userId,
  );
  const owned = new Map(rows.map((row) => [row.pokemon_id, row]));
  const order: Rarity[] = [
    "common",
    "uncommon",
    "rare",
    "double_rare",
    "ultra_rare",
    "illustration_rare",
    "illustration_speciale",
    "secrete",
  ];
  return [...pokemon.values()]
    .sort((a, b) => a.pokedexNumber - b.pokedexNumber)
    .map((p) => {
      const row = owned.get(p.id);
      const rarities = (row?.rarities ?? "").split(",").filter(Boolean) as Rarity[];
      const best = rarities.sort((a, b) => order.indexOf(b) - order.indexOf(a))[0] ?? null;
      return {
        pokemon: p,
        discovered: Boolean(row),
        cardCount: row?.count ?? 0,
        bestRarity: best,
        firstObtainedAt: row?.first_obtained_at ?? null,
      };
    });
}

export function getPokemonNameMap(): Record<number, string> {
  const rows = all<{ id: number; name_fr: string }>(
    "SELECT id, name_fr FROM pokemon ORDER BY pokedex_number",
  );
  const map: Record<number, string> = {};
  for (const row of rows) map[row.id] = row.name_fr;
  return map;
}

export function getPokemonById(id: number): Pokemon | null {
  const row = get<PokemonRow>("SELECT * FROM pokemon WHERE id = ?", id);
  return row ? mapPokemon(row) : null;
}

export function getPokemonCards(pokemonId: number, userId?: string | null): CardView[] {
  const pokemon = loadPokemonMap();
  const rows = all<CardRowDb>(
    `SELECT c.*, uc.quantity, uc.first_obtained_at
     FROM cards c LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ?
     WHERE c.pokemon_id = ? ORDER BY c.sort_index`,
    userId ?? "__none__",
    pokemonId,
  );
  return rows
    .map((row) => {
      const p = pokemon.get(row.pokemon_id);
      return p ? mapCard(row, p) : null;
    })
    .filter((c): c is CardView => Boolean(c));
}

export function getUniverse() {
  const cards =
    get<{ count: number }>("SELECT COUNT(*) AS count FROM cards")?.count ?? 0;
  const pokemon =
    get<{ count: number }>("SELECT COUNT(*) AS count FROM pokemon")?.count ?? 0;
  const sets =
    get<{ count: number }>("SELECT COUNT(*) AS count FROM booster_sets WHERE active = 1")
      ?.count ?? 0;
  return { cards, pokemon, sets };
}

export function getRewardHistory(userId: string, limit = 12) {
  return all<{
    id: number;
    kind: string;
    label: string;
    coins: number;
    xp: number;
    created_at: string;
  }>(
    "SELECT id, kind, label, coins, xp, created_at FROM reward_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
    userId,
    limit,
  ).map((row) => ({
    id: row.id,
    kind: row.kind,
    label: row.label,
    coins: row.coins,
    xp: row.xp,
    createdAt: row.created_at,
  }));
}

export function getOpeningsCount(userId: string) {
  return (
    get<{ count: number }>(
      "SELECT COUNT(*) AS count FROM booster_openings WHERE user_id = ?",
      userId,
    )?.count ?? 0
  );
}

export function getLastOpenings(userId: string, limit = 5) {
  return all<{
    id: string;
    booster_id: string;
    opened_at: string;
    new_count: number;
    card_count: number;
    name: string;
    code: string;
    accent: string;
    accent_2: string;
  }>(
    `SELECT o.id, o.booster_id, o.opened_at, o.new_count, o.card_count,
            s.name, s.code, s.accent, s.accent_2
     FROM booster_openings o JOIN booster_sets s ON s.id = o.booster_id
     WHERE o.user_id = ? ORDER BY o.opened_at DESC LIMIT ?`,
    userId,
    limit,
  );
}

export function getPokedexProgress(userId: string) {
  const rows = all<{ generation: number; total: number; discovered: number }>(
    `SELECT p.generation,
            COUNT(DISTINCT p.id) AS total,
            COUNT(DISTINCT uc.pokemon_id) AS discovered
     FROM pokemon p
     LEFT JOIN (SELECT DISTINCT c.pokemon_id
                FROM user_cards uc2 JOIN cards c ON c.id = uc2.card_id
                WHERE uc2.user_id = ?) uc ON uc.pokemon_id = p.id
     GROUP BY p.generation
     ORDER BY p.generation`,
    userId,
  );
  return rows.map((r) => ({
    generation: r.generation,
    total: r.total,
    discovered: r.discovered ?? 0,
  }));
}

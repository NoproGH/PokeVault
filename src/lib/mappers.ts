import "server-only";
import type { BoosterSet, CardRow, CardView, Pokemon } from "./types";
import { all } from "./db";

export type PokemonRow = {
  id: number;
  pokedex_number: number;
  name_fr: string;
  name_en: string;
  types: string;
  generation: number;
  region: string;
  artwork_url: string | null;
  sprite_url: string | null;
  description: string;
  genus: string;
  color: string;
  height: number;
  weight: number;
  is_legendary: number;
  is_mythical: number;
  evolution_chain: string;
  evolution_stage: number;
  base_experience: number;
  stats: string;
};

export function mapPokemon(row: PokemonRow): Pokemon {
  return {
    id: row.id,
    pokedexNumber: row.pokedex_number,
    nameFr: row.name_fr,
    nameEn: row.name_en,
    types: safeParse(row.types, []),
    generation: row.generation,
    region: row.region,
    artworkUrl: row.artwork_url,
    spriteUrl: row.sprite_url,
    description: row.description,
    genus: row.genus,
    color: row.color,
    height: row.height,
    weight: row.weight,
    isLegendary: Boolean(row.is_legendary),
    isMythical: Boolean(row.is_mythical),
    evolutionChain: safeParse(row.evolution_chain, []),
    evolutionStage: row.evolution_stage,
    baseExperience: row.base_experience,
    stats: safeParse(row.stats, {}),
  };
}

export function safeParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export type CardRowDb = {
  id: string;
  pokemon_id: number;
  set_id: string;
  rarity: CardRow["rarity"];
  variant: CardRow["variant"];
  card_number: number;
  set_total: number;
  artwork_style: string;
  sort_index: number;
  quantity?: number;
  first_obtained_at?: string | null;
};

export function mapCard(row: CardRowDb, pokemon: Pokemon): CardView {
  const meta = setMeta().get(row.set_id);
  return {
    id: row.id,
    pokemonId: row.pokemon_id,
    setId: row.set_id,
    rarity: row.rarity,
    variant: row.variant,
    cardNumber: row.card_number,
    setTotal: row.set_total,
    artworkStyle: row.artwork_style,
    sortIndex: row.sort_index,
    pokemon,
    setName: meta?.name,
    setCode: meta?.code,
    quantity: row.quantity,
    firstObtainedAt: row.first_obtained_at ?? null,
  };
}

let setMetaCache: Map<string, { name: string; code: string }> | null = null;

function setMeta(): Map<string, { name: string; code: string }> {
  if (!setMetaCache) {
    const rows = all<{ id: string; name: string; code: string }>(
      "SELECT id, name, code FROM booster_sets",
    );
    setMetaCache = new Map(rows.map((row) => [row.id, { name: row.name, code: row.code }]));
  }
  return setMetaCache;
}

export type SetRowDb = {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  theme: string;
  accent: string;
  accent_2: string;
  generation: number;
  price: number;
  card_count: number;
  featured_pokemon_id: number | null;
  cover_pokemon_ids: string;
  slot_config: string;
  rarity_weights: string;
  active: number;
  sort_order: number;
  card_total?: number;
  pool_size?: number;
};

export function mapSet(row: SetRowDb): BoosterSet {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    theme: row.theme,
    accent: row.accent,
    accent2: row.accent_2,
    generation: row.generation,
    price: row.price,
    cardCount: row.card_count,
    featuredPokemonId: row.featured_pokemon_id,
    coverPokemonIds: safeParse(row.cover_pokemon_ids, []),
    slotConfig: safeParse(row.slot_config, []),
    rarityWeights: safeParse(row.rarity_weights, {}),
    active: Boolean(row.active),
    sortOrder: row.sort_order,
    cardTotal: row.card_total,
    poolSize: row.pool_size,
  };
}

export function loadPokemonMap(): Map<number, Pokemon> {
  const rows = all<PokemonRow>("SELECT * FROM pokemon");
  return new Map(rows.map((row) => [row.id, mapPokemon(row)]));
}

export type Rarity =
  | "common"
  | "uncommon"
  | "rare"
  | "double_rare"
  | "ultra_rare"
  | "illustration_rare"
  | "illustration_speciale"
  | "secrete";

export type Variant = "standard" | "brillante" | "holo" | "alternative" | "speciale";

export type PokemonType = { slug: string; name: string };

export type Pokemon = {
  id: number;
  pokedexNumber: number;
  nameFr: string;
  nameEn: string;
  types: PokemonType[];
  generation: number;
  region: string;
  artworkUrl: string | null;
  spriteUrl: string | null;
  description: string;
  genus: string;
  color: string;
  height: number;
  weight: number;
  isLegendary: boolean;
  isMythical: boolean;
  evolutionChain: number[];
  evolutionStage: number;
  baseExperience: number;
  stats: Record<string, number>;
};

export type BoosterSet = {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  theme: string;
  accent: string;
  accent2: string;
  generation: number;
  price: number;
  cardCount: number;
  featuredPokemonId: number | null;
  coverPokemonIds: number[];
  slotConfig: SlotConfig[];
  rarityWeights: Record<string, number>;
  active: boolean;
  sortOrder: number;
  poolSize?: number;
  cardTotal?: number;
};

export type SlotConfig = {
  index: number;
  weights: Partial<Record<Rarity, number>>;
};

export type CardRow = {
  id: string;
  pokemonId: number;
  setId: string;
  rarity: Rarity;
  variant: Variant;
  cardNumber: number;
  setTotal: number;
  artworkStyle: string;
  sortIndex: number;
};

export type CardView = CardRow & {
  pokemon: Pokemon;
  setName?: string;
  setCode?: string;
  quantity?: number;
  firstObtainedAt?: string | null;
  isNew?: boolean;
};

export type User = {
  id: string;
  username: string;
  avatar: string;
  level: number;
  experience: number;
  pokecoins: number;
  isAdmin: boolean;
  favoriteCardId: string | null;
  boostersOpened: number;
  pityCounter: number;
  newCardsTotal: number;
  createdAt: string;
  lastSeenAt: string;
  settings: Record<string, unknown>;
};

export type PityConfig = {
  threshold: number;
  hardPity: number;
  step: number;
  minRarity: Rarity;
  enabled: boolean;
};

export type EconomyConfig = {
  startingCoins: number;
  xpPerBooster: number;
  xpPerNewCard: number;
  dailyBaseCoins: number;
  dailyStreakBonus: number;
  dailyMaxCoins: number;
  boosterXp: number;
};

export type MissionRequirement =
  | { type: "daily_openings"; target: number }
  | { type: "daily_new_pokemon"; target: number }
  | { type: "daily_type_cards"; typeSlug: string; target: number }
  | { type: "daily_cards"; target: number }
  | { type: "type_cards"; typeSlug: string; target: number }
  | { type: "distinct_pokemon"; target: number }
  | { type: "distinct_cards"; target: number }
  | { type: "rarity_at_least"; rarity: Rarity; target: number }
  | { type: "complete_set"; target: number }
  | { type: "generation_pokemon"; generation: number; target: number }
  | { type: "boosters_total"; target: number }
  | { type: "level"; target: number }
  | { type: "daily_streak"; target: number };

export type MissionRow = {
  id: string;
  title: string;
  description: string;
  requirement: MissionRequirement;
  rewardCoins: number;
  rewardXp: number;
  frequency: "daily" | "collection" | "achievement";
  category: string;
  icon: string;
  target: number;
  sortOrder: number;
};

export type MissionView = MissionRow & {
  progress: number;
  completed: boolean;
  claimed: boolean;
  periodKey: string;
};

export type CollectionStats = {
  distinctCards: number;
  totalCards: number;
  distinctPokemon: number;
  boostersOpened: number;
  level: number;
  dailyStreak: number;
  cardsByType: Record<string, number>;
  cardsByRarity: Record<string, number>;
  pokemonByGeneration: Record<number, number>;
  setProgress: {
    setId: string;
    name: string;
    code: string;
    owned: number;
    total: number;
    percent: number;
  }[];
  completeSets: number;
  todayOpenings: number;
  todayNewPokemon: number;
  todayCards: number;
  todayTypeCards: Record<string, number>;
};

export type OpeningCard = CardView & { isNew: boolean; position: number; ownedAfter: number };

export type OpeningResult = {
  openingId: string;
  setId: string;
  setName: string;
  setCode: string;
  accent: string;
  accent2: string;
  cards: OpeningCard[];
  newCount: number;
  duplicateCount: number;
  cost: number;
  coins: number;
  level: number;
  experience: number;
  experienceToNext: number;
  pityBefore: number;
  pityAfter: number;
  completedMissions: string[];
  quickMode: boolean;
  openedAt: string;
};

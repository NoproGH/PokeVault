#!/usr/bin/env node
/**
 * PokéVault — seed de la base de données.
 *
 * Génère :
 *  - les 493 Pokémon (snapshot PokéAPI)
 *  - 7 boosters thématiques et leurs pools pondérés
 *  - le catalogue de cartes (raretés + variantes)
 *  - les missions quotidiennes / collection / succès
 *  - la configuration d'économie et de pity
 *  - un compte de démonstration
 *
 * Usage : node scripts/seed.mjs [--reset]
 */
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const DB_PATH = process.env.POKEVAULT_DB ?? path.join(ROOT, "data", "pokevault.db");
const RESET = process.argv.includes("--reset");

const pokedex = JSON.parse(readFileSync(path.join(ROOT, "data", "pokedex.json"), "utf8"));
const byId = new Map(pokedex.pokemon.map((p) => [p.id, p]));

// ---------------------------------------------------------------------------
// Contenu du jeu
// ---------------------------------------------------------------------------

const SETS = [
  {
    id: "origines-kanto",
    code: "KAN",
    name: "Origines de Kanto",
    subtitle: "Là où tout a commencé",
    description:
      "Le premier chapitre de votre collection. Redécouvrez les compagnons de Pallet, les gardiens des îles et les légendes fondatrices de la région de Kanto.",
    theme: "Kanto",
    accent: "#38bdf8",
    accent2: "#4ade80",
    generation: 1,
    price: 100,
    featured: 3,
    pokemon: [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
      23, 24, 25, 26, 27, 28, 35, 36, 37, 38, 39, 40, 52, 53, 54, 55, 58, 59, 63, 64,
      65, 66, 67, 68, 74, 75, 76, 92, 93, 94, 95, 104, 113, 123, 127, 129, 130, 131,
      133, 137, 143, 147, 148, 149, 150, 151,
    ],
    chase: [3, 6, 9, 25, 65, 94, 130, 133, 143, 149, 150, 151, 131],
  },
  {
    id: "puissance-electrique",
    code: "ELE",
    name: "Puissance Électrique",
    subtitle: "Cent mille volts de pur plaisir",
    description:
      "Une décharge de cartes électrisantes. Pikachu, Raikou et les créatures les plus survoltées de toutes les générations se donnent rendez-vous dans ce booster haute tension.",
    theme: "Électrik",
    accent: "#facc15",
    accent2: "#38bdf8",
    generation: 1,
    price: 120,
    featured: 25,
    pokemon: [
      25, 26, 81, 82, 100, 101, 125, 135, 137, 145, 170, 171, 172, 179, 180, 181, 208,
      212, 227, 233, 239, 243, 306, 309, 310, 311, 312, 379, 403, 404, 405, 417, 448,
      462, 466, 474, 479,
    ],
    chase: [25, 26, 145, 243, 405, 466, 462, 135, 181, 479, 82, 172, 101],
  },
  {
    id: "mysteres-johto",
    code: "JOH",
    name: "Mystères de Johto",
    subtitle: "Entre ombre et lumière",
    description:
      "Les brumes de Rosalia cachent des créatures insaisissables. Ce booster explore le versant mystique de Johto : spectres, gardiens et légendes endormies.",
    theme: "Johto",
    accent: "#a78bfa",
    accent2: "#f472b6",
    generation: 2,
    price: 120,
    featured: 197,
    pokemon: [
      92, 93, 94, 152, 153, 154, 155, 156, 157, 158, 159, 160, 163, 164, 167, 168, 169,
      175, 176, 177, 178, 179, 180, 181, 196, 197, 198, 200, 201, 202, 203, 206, 215,
      225, 228, 229, 233, 234, 238, 243, 244, 245, 249, 250, 251,
    ],
    chase: [197, 249, 250, 251, 154, 157, 160, 196, 229, 94, 201, 215, 178],
  },
  {
    id: "legendes-aquatiques",
    code: "AQU",
    name: "Légendes Aquatiques",
    subtitle: "Les profondeurs vous appellent",
    description:
      "Des abysses aux lagunes cristallines, plongez à la rencontre des Pokémon aquatiques les plus majestueux. Un booster aussi profond qu'un océan de possibilités.",
    theme: "Eau",
    accent: "#22d3ee",
    accent2: "#6366f1",
    generation: 3,
    price: 140,
    featured: 131,
    pokemon: [
      7, 8, 9, 54, 55, 60, 61, 62, 72, 73, 79, 80, 86, 87, 90, 91, 98, 99, 116, 117,
      118, 119, 120, 121, 129, 130, 131, 134, 138, 139, 140, 141, 147, 148, 149, 158,
      159, 160, 170, 171, 183, 184, 186, 194, 195, 199, 211, 222, 223, 224, 226, 230,
      245, 249, 320, 321, 339, 340, 341, 342, 349, 350, 366, 367, 368, 369, 370, 380,
      382, 418, 419, 456, 457, 458, 489, 490,
    ],
    chase: [131, 130, 9, 134, 245, 249, 382, 350, 121, 141, 490, 489, 369],
  },
  {
    id: "flammes-rares",
    code: "FLM",
    name: "Flammes Rares",
    subtitle: "Touchez le feu sacré",
    description:
      "Un booster incandescent où chaque carte crépite. Dracaufeu, Ho-Oh et les flammes les plus rares de l'histoire Pokémon vous attendent au cœur du brasier.",
    theme: "Feu",
    accent: "#fb923c",
    accent2: "#ef4444",
    generation: 4,
    price: 150,
    featured: 6,
    pokemon: [
      4, 5, 6, 37, 38, 58, 59, 77, 78, 126, 136, 146, 155, 156, 157, 218, 219, 228,
      229, 240, 244, 250, 255, 256, 257, 322, 323, 324, 390, 391, 392, 467, 485,
    ],
    chase: [6, 146, 136, 244, 250, 157, 257, 392, 467, 485, 59, 38, 219],
  },
  {
    id: "nature-sauvage",
    code: "NAT",
    name: "Nature Sauvage",
    subtitle: "La vie à l'état pur",
    description:
      "Forêts profondes, prairies infinies et marais secrets. Ce booster célèbre la puissance tranquille du vivant, de Bulbizarre aux gardiens de la forêt.",
    theme: "Plante",
    accent: "#4ade80",
    accent2: "#a3e635",
    generation: 4,
    price: 120,
    featured: 251,
    pokemon: [
      1, 2, 3, 10, 11, 12, 13, 14, 15, 43, 44, 45, 46, 47, 69, 70, 71, 102, 103, 114,
      123, 127, 152, 153, 154, 165, 166, 182, 187, 188, 189, 191, 192, 204, 205, 214,
      246, 247, 248, 251, 252, 253, 254, 265, 266, 267, 268, 269, 270, 271, 272, 273,
      274, 275, 285, 286, 287, 288, 289, 315, 331, 332, 345, 346, 357, 387, 388, 389,
      407, 414, 420, 421, 455, 459, 460, 465, 470, 471, 472,
    ],
    chase: [251, 3, 154, 254, 389, 248, 286, 470, 407, 45, 465, 460, 332],
  },
  {
    id: "dimensions-cosmiques",
    code: "COS",
    name: "Dimensions Cosmiques",
    subtitle: "Au-delà de l'espace-temps",
    description:
      "Le booster le plus rare de PokéVault. Arceus, Dialga, Palkia et Giratina ouvrent une faille entre les mondes. Oserez-vous regarder de l'autre côté ?",
    theme: "Psy",
    accent: "#c084fc",
    accent2: "#f0abfc",
    generation: 4,
    price: 160,
    featured: 493,
    pokemon: [
      92, 93, 94, 96, 97, 102, 103, 121, 122, 124, 137, 150, 151, 196, 197, 201, 202,
      203, 238, 249, 250, 251, 280, 281, 282, 302, 303, 306, 337, 338, 343, 344, 352,
      353, 354, 355, 356, 358, 359, 374, 375, 376, 377, 378, 379, 380, 381, 382, 383,
      384, 385, 386, 429, 433, 436, 437, 442, 462, 475, 476, 477, 478, 479, 480, 481,
      482, 483, 484, 485, 486, 487, 488, 490, 491, 492, 493,
    ],
    chase: [493, 150, 249, 250, 384, 386, 483, 484, 487, 480, 481, 385, 151],
  },
];

const RARITY_ORDER = [
  "common",
  "uncommon",
  "rare",
  "double_rare",
  "ultra_rare",
  "illustration_rare",
  "illustration_speciale",
  "secrete",
];

const SLOT_CONFIG = [
  { index: 1, weights: { common: 100 } },
  { index: 2, weights: { common: 72, uncommon: 28 } },
  { index: 3, weights: { common: 40, uncommon: 45, rare: 15 } },
  {
    index: 4,
    weights: {
      uncommon: 55,
      rare: 32,
      double_rare: 11,
      ultra_rare: 1.6,
      illustration_rare: 0.4,
    },
  },
  {
    index: 5,
    weights: {
      rare: 62,
      double_rare: 25,
      ultra_rare: 8,
      illustration_rare: 3.2,
      illustration_speciale: 1.4,
      secrete: 0.4,
    },
  },
];

const RARITY_WEIGHTS = {
  common: 100,
  uncommon: 100,
  rare: 100,
  double_rare: 100,
  ultra_rare: 100,
  illustration_rare: 100,
  illustration_speciale: 100,
  secrete: 100,
};

const MISSIONS = [
  // Quotidiennes
  {
    id: "daily-open-2",
    title: "Premières lueurs",
    description: "Ouvrir 2 boosters aujourd'hui.",
    requirement: { type: "daily_openings", target: 2 },
    reward_coins: 80,
    reward_xp: 30,
    frequency: "daily",
    category: "daily",
    icon: "package",
    target: 2,
    sort: 1,
  },
  {
    id: "daily-new-1",
    title: "Une nouvelle rencontre",
    description: "Découvrir 1 nouveau Pokémon aujourd'hui.",
    requirement: { type: "daily_new_pokemon", target: 1 },
    reward_coins: 100,
    reward_xp: 40,
    frequency: "daily",
    category: "daily",
    icon: "sparkles",
    target: 1,
    sort: 2,
  },
  {
    id: "daily-water-3",
    title: "Marée montante",
    description: "Obtenir 3 cartes de type Eau aujourd'hui.",
    requirement: { type: "daily_type_cards", typeSlug: "water", target: 3 },
    reward_coins: 70,
    reward_xp: 25,
    frequency: "daily",
    category: "daily",
    icon: "droplets",
    target: 3,
    sort: 3,
  },
  {
    id: "daily-collect-5",
    title: "Récolte du jour",
    description: "Obtenir 5 cartes aujourd'hui, toutes raretés confondues.",
    requirement: { type: "daily_cards", target: 5 },
    reward_coins: 60,
    reward_xp: 20,
    frequency: "daily",
    category: "daily",
    icon: "layers",
    target: 5,
    sort: 4,
  },
  // Collection
  {
    id: "col-fire-10",
    title: "Brasier intérieur",
    description: "Collectionner 10 cartes de type Feu.",
    requirement: { type: "type_cards", typeSlug: "fire", target: 10 },
    reward_coins: 200,
    reward_xp: 80,
    frequency: "collection",
    category: "collection",
    icon: "flame",
    target: 10,
    sort: 1,
  },
  {
    id: "col-water-10",
    title: "Affinité marine",
    description: "Collectionner 10 cartes de type Eau.",
    requirement: { type: "type_cards", typeSlug: "water", target: 10 },
    reward_coins: 200,
    reward_xp: 80,
    frequency: "collection",
    category: "collection",
    icon: "droplets",
    target: 10,
    sort: 2,
  },
  {
    id: "col-discover-50",
    title: "Explorateur",
    description: "Découvrir 50 Pokémon différents.",
    requirement: { type: "distinct_pokemon", target: 50 },
    reward_coins: 400,
    reward_xp: 150,
    frequency: "collection",
    category: "collection",
    icon: "compass",
    target: 50,
    sort: 3,
  },
  {
    id: "col-ultra-1",
    title: "Éclat rare",
    description: "Obtenir une carte Ultra Rare ou supérieure.",
    requirement: { type: "rarity_at_least", rarity: "ultra_rare", target: 1 },
    reward_coins: 300,
    reward_xp: 120,
    frequency: "collection",
    category: "collection",
    icon: "gem",
    target: 1,
    sort: 4,
  },
  {
    id: "col-set-complete",
    title: "Série complète",
    description: "Compléter l'intégralité d'une série de boosters.",
    requirement: { type: "complete_set", target: 1 },
    reward_coins: 1200,
    reward_xp: 400,
    frequency: "collection",
    category: "collection",
    icon: "trophy",
    target: 1,
    sort: 5,
  },
  {
    id: "col-dex-kanto",
    title: "Maître de Kanto",
    description: "Découvrir les 151 Pokémon de la génération I.",
    requirement: { type: "generation_pokemon", generation: 1, target: 151 },
    reward_coins: 1500,
    reward_xp: 500,
    frequency: "collection",
    category: "collection",
    icon: "crown",
    target: 151,
    sort: 6,
  },
  {
    id: "col-cards-100",
    title: "Bibliothèque vivante",
    description: "Posséder 100 cartes différentes.",
    requirement: { type: "distinct_cards", target: 100 },
    reward_coins: 500,
    reward_xp: 200,
    frequency: "collection",
    category: "collection",
    icon: "library",
    target: 100,
    sort: 7,
  },
  // Succès
  {
    id: "ach-first-open",
    title: "Première ouverture",
    description: "Ouvrir votre tout premier booster.",
    requirement: { type: "boosters_total", target: 1 },
    reward_coins: 100,
    reward_xp: 50,
    frequency: "achievement",
    category: "achievement",
    icon: "package-open",
    target: 1,
    sort: 1,
  },
  {
    id: "ach-first-pokemon",
    title: "Premier compagnon",
    description: "Découvrir votre premier Pokémon.",
    requirement: { type: "distinct_pokemon", target: 1 },
    reward_coins: 50,
    reward_xp: 25,
    frequency: "achievement",
    category: "achievement",
    icon: "sparkles",
    target: 1,
    sort: 2,
  },
  {
    id: "ach-first-rare",
    title: "Toucher l'éclat",
    description: "Obtenir une carte Rare ou supérieure.",
    requirement: { type: "rarity_at_least", rarity: "rare", target: 1 },
    reward_coins: 150,
    reward_xp: 60,
    frequency: "achievement",
    category: "achievement",
    icon: "star",
    target: 1,
    sort: 3,
  },
  {
    id: "ach-collector-10",
    title: "Collectionneur débutant",
    description: "Posséder 10 cartes différentes.",
    requirement: { type: "distinct_cards", target: 10 },
    reward_coins: 200,
    reward_xp: 80,
    frequency: "achievement",
    category: "achievement",
    icon: "layers",
    target: 10,
    sort: 4,
  },
  {
    id: "ach-open-10",
    title: "Apprenti dresseur",
    description: "Ouvrir 10 boosters.",
    requirement: { type: "boosters_total", target: 10 },
    reward_coins: 300,
    reward_xp: 120,
    frequency: "achievement",
    category: "achievement",
    icon: "box",
    target: 10,
    sort: 5,
  },
  {
    id: "ach-level-5",
    title: "Niveau 5",
    description: "Atteindre le niveau 5.",
    requirement: { type: "level", target: 5 },
    reward_coins: 250,
    reward_xp: 0,
    frequency: "achievement",
    category: "achievement",
    icon: "trending-up",
    target: 5,
    sort: 6,
  },
  {
    id: "ach-level-10",
    title: "Dresseur confirmé",
    description: "Atteindre le niveau 10.",
    requirement: { type: "level", target: 10 },
    reward_coins: 600,
    reward_xp: 0,
    frequency: "achievement",
    category: "achievement",
    icon: "award",
    target: 10,
    sort: 7,
  },
  {
    id: "ach-set-master",
    title: "Maître d'une série",
    description: "Compléter une série de boosters.",
    requirement: { type: "complete_set", target: 1 },
    reward_coins: 800,
    reward_xp: 300,
    frequency: "achievement",
    category: "achievement",
    icon: "medal",
    target: 1,
    sort: 8,
  },
  {
    id: "ach-streak-7",
    title: "Fidèle au poste",
    description: "Se connecter 7 jours d'affilée.",
    requirement: { type: "daily_streak", target: 7 },
    reward_coins: 300,
    reward_xp: 150,
    frequency: "achievement",
    category: "achievement",
    icon: "calendar-check",
    target: 7,
    sort: 9,
  },
  {
    id: "ach-dex-50",
    title: "Demi-Pokédex",
    description: "Découvrir 50 Pokémon.",
    requirement: { type: "distinct_pokemon", target: 50 },
    reward_coins: 400,
    reward_xp: 180,
    frequency: "achievement",
    category: "achievement",
    icon: "book-open",
    target: 50,
    sort: 10,
  },
];

const PITY_CONFIG = {
  threshold: 8,
  hardPity: 20,
  step: 0.16,
  minRarity: "double_rare",
  enabled: true,
};

const ECONOMY_CONFIG = {
  startingCoins: 800,
  xpPerBooster: 25,
  xpPerNewCard: 12,
  dailyBaseCoins: 100,
  dailyStreakBonus: 25,
  dailyMaxCoins: 325,
  boosterXp: 25,
};

// ---------------------------------------------------------------------------
// Génération des cartes
// ---------------------------------------------------------------------------

function tierFor(p) {
  if (p.isLegendary || p.isMythical) return "rare";
  if (p.evolutionStage >= 2) return "rare";
  if (p.evolutionStage === 1) return "uncommon";
  return "common";
}

const RARITY_LABEL = {
  common: "Commune",
  uncommon: "Peu commune",
  rare: "Rare",
  double_rare: "Double rare",
  ultra_rare: "Ultra rare",
  illustration_rare: "Illustration rare",
  illustration_speciale: "Illustration spéciale",
  secrete: "Secrète",
};

function buildCards(set) {
  const cards = [];
  const pool = set.pokemon.map((id) => byId.get(id)).filter(Boolean);
  const base = [];
  for (const p of pool) {
    const rarity = tierFor(p);
    base.push({
      pokemon: p,
      rarity,
      variant: "standard",
      artwork: "classic",
      weight: Math.max(18, 100 - p.evolutionStage * 22 - (p.isLegendary ? 55 : 0)),
    });
  }
  const setTotal = base.length;
  let num = 1;
  for (const b of base) {
    cards.push({
      id: `${set.id}-${String(b.pokemon.id).padStart(3, "0")}-${b.rarity}-standard`,
      pokemon_id: b.pokemon.id,
      rarity: b.rarity,
      variant: "standard",
      artwork_style: "classic",
      card_number: num++,
      set_total: setTotal,
      weight: b.weight,
    });
  }

  const chase = set.chase.filter((id) => set.pokemon.includes(id));
  const used = new Set();
  const pick = (id, rarity, variant, artwork, weight) => {
    if (!id) return;
    const key = `${id}-${rarity}-${variant}`;
    if (used.has(key)) return;
    used.add(key);
    cards.push({
      id: `${set.id}-${String(id).padStart(3, "0")}-${rarity}-${variant}`,
      pokemon_id: id,
      rarity,
      variant,
      artwork_style: artwork,
      card_number: num++,
      set_total: setTotal,
      weight,
    });
  };

  // Secrète (or) — la carte signature du booster
  pick(chase[0], "secrete", "speciale", "gold", 12);
  // Illustrations spéciales
  pick(chase[1], "illustration_speciale", "speciale", "fullart", 22);
  pick(chase[2], "illustration_speciale", "speciale", "fullart", 22);
  // Illustrations rares
  for (const id of chase.slice(3, 7)) {
    pick(id, "illustration_rare", "alternative", "fullart", 35);
  }
  // Holos ultra rares
  for (const id of chase.slice(7, 13)) {
    pick(id, "ultra_rare", "holo", "holo", 55);
  }
  // Brillantes (shiny) — doubles rares
  const shinyPool = pool
    .filter((p) => !set.chase.includes(p.id) && (p.evolutionStage >= 1 || p.isLegendary))
    .slice(0, 6);
  for (const p of shinyPool) {
    pick(p.id, "double_rare", "brillante", "shiny", 70);
  }

  return { cards, setTotal };
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

if (RESET) {
  for (const suffix of ["", "-wal", "-shm"]) {
    const f = DB_PATH + suffix;
    if (existsSync(f)) rmSync(f);
  }
  console.log("Base supprimée.");
}
mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
db.exec(readFileSync(path.join(ROOT, "data", "schema.sql"), "utf8"));

// Migration douce pour les bases créées avant l'ajout du rôle administrateur.
const userColumns = db.prepare("PRAGMA table_info(users)").all();
if (!userColumns.some((column) => column.name === "is_admin")) {
  db.exec("ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;");
}

// Solde sentinelle des comptes administrateurs (voir src/lib/coins.ts).
const INFINITE_COINS = 999_999_999;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const now = new Date().toISOString();

db.exec("BEGIN");
try {
  // Pokémon -----------------------------------------------------------------
  const insertPokemon = db.prepare(`
    INSERT INTO pokemon (id, pokedex_number, name_fr, name_en, types, generation, region,
      artwork_url, sprite_url, description, genus, color, height, weight, is_legendary,
      is_mythical, evolution_chain, evolution_stage, base_experience, stats)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET
      name_fr=excluded.name_fr, types=excluded.types, artwork_url=excluded.artwork_url,
      description=excluded.description, evolution_chain=excluded.evolution_chain
  `);
  for (const p of pokedex.pokemon) {
    insertPokemon.run(
      p.id,
      p.pokedex_number ?? p.id,
      p.nameFr,
      p.nameEn,
      JSON.stringify(p.types),
      p.generation,
      p.region,
      p.artwork,
      p.sprite,
      p.description,
      p.genus,
      p.color,
      p.height,
      p.weight,
      p.isLegendary ? 1 : 0,
      p.isMythical ? 1 : 0,
      JSON.stringify(p.chainIds ?? []),
      p.evolutionStage ?? 0,
      p.baseExperience ?? 0,
      JSON.stringify(p.stats ?? {}),
    );
  }

  // Boosters ----------------------------------------------------------------
  // Sans --reset, on conserve le contenu et les collections existantes.
  const hasContent = db.prepare("SELECT COUNT(*) AS n FROM cards").get().n > 0;
  if (!hasContent) {
    db.exec("DELETE FROM cards");
    db.exec("DELETE FROM booster_pokemon");
    db.exec("DELETE FROM booster_sets");
  } else {
    console.log("  Contenu déjà présent — collections préservées (--reset pour régénérer).");
  }

  const insertSet = db.prepare(`
    INSERT INTO booster_sets (id, code, name, subtitle, description, theme, accent, accent_2,
      generation, price, card_count, featured_pokemon_id, cover_pokemon_ids, slot_config,
      rarity_weights, active, sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `);
  const insertBoosterPokemon = db.prepare(
    "INSERT INTO booster_pokemon (booster_id, pokemon_id, weight, rarity) VALUES (?,?,?,?)",
  );
  const insertCard = db.prepare(`
    INSERT INTO cards (id, pokemon_id, set_id, rarity, variant, card_number, set_total,
      artwork_style, sort_index)
    VALUES (?,?,?,?,?,?,?,?,?)
  `);

  if (!hasContent) SETS.forEach((set, index) => {
    const featured = byId.get(set.featured);
    const covers = [set.featured, ...set.chase.slice(1, 4)].filter(Boolean);
    insertSet.run(
      set.id,
      set.code,
      set.name,
      set.subtitle,
      set.description,
      set.theme,
      set.accent,
      set.accent2,
      set.generation,
      set.price,
      5,
      set.featured,
      JSON.stringify(covers),
      JSON.stringify(SLOT_CONFIG),
      JSON.stringify(RARITY_WEIGHTS),
      1,
      index,
    );

    for (const pid of set.pokemon) {
      const p = byId.get(pid);
      if (!p) continue;
      const tier = tierFor(p);
      const weight = Math.max(
        18,
        100 - (p.evolutionStage ?? 0) * 22 - (p.isLegendary ? 55 : 0),
      );
      insertBoosterPokemon.run(set.id, pid, weight, tier);
    }

    const { cards } = buildCards(set);
    cards.forEach((c, i) => {
      insertCard.run(
        c.id,
        c.pokemon_id,
        set.id,
        c.rarity,
        c.variant,
        c.card_number,
        c.set_total,
        c.artwork_style,
        i,
      );
    });
    console.log(
      `  ${set.code} — ${set.name} : ${set.pokemon.length} Pokémon, ${cards.length} cartes`,
    );
  });

  // Missions ----------------------------------------------------------------
  const insertMission = db.prepare(`
    INSERT INTO missions (id, title, description, requirement, reward_coins, reward_xp,
      frequency, category, icon, target, sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title, description=excluded.description, requirement=excluded.requirement,
      reward_coins=excluded.reward_coins, reward_xp=excluded.reward_xp, target=excluded.target
  `);
  for (const m of MISSIONS) {
    insertMission.run(
      m.id,
      m.title,
      m.description,
      JSON.stringify(m.requirement),
      m.reward_coins,
      m.reward_xp,
      m.frequency,
      m.category,
      m.icon,
      m.target,
      m.sort,
    );
  }

  // Config ------------------------------------------------------------------
  const upsertConfig = db.prepare(
    "INSERT INTO game_config (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  );
  upsertConfig.run("pity", JSON.stringify(PITY_CONFIG));
  upsertConfig.run("economy", JSON.stringify(ECONOMY_CONFIG));
  upsertConfig.run("rarities", JSON.stringify(RARITY_LABEL));

  // Compte de démonstration -------------------------------------------------
  const demoId = "usr_demo_pokevault";
  const existing = db.prepare("SELECT id FROM users WHERE id = ?").get(demoId);
  if (!existing) {
    db.prepare(`
      INSERT INTO users (id, username, password_hash, avatar, level, experience, pokecoins,
        boosters_opened, pity_counter, new_cards_total, created_at, last_seen_at, settings)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      demoId,
      "Dresseur",
      hashPassword("pokevault"),
      "25",
      1,
      0,
      1200,
      0,
      0,
      0,
      now,
      now,
      "{}",
    );
  } else {
    db.prepare("UPDATE users SET pokecoins = MAX(pokecoins, 1200) WHERE id = ?").run(demoId);
  }

  // Compte administrateur ---------------------------------------------------
  // En local : root / root, pratique pour tester.
  // En public (PV_PUBLIC=1, ou NODE_ENV=production dans l'image Docker) : le
  // compte n'est créé que si PV_ADMIN_PASSWORD est fourni. Sans ce garde-fou,
  // n'importe qui pourrait se connecter en admin.
  const publicMode =
    process.env.PV_PUBLIC === "1" || process.env.NODE_ENV === "production";
  const adminPassword = (process.env.PV_ADMIN_PASSWORD ?? "").trim();
  const rootId = "usr_root_admin";
  const existingRoot = db
    .prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE")
    .get("root");

  if (publicMode && !adminPassword) {
    console.log(
      "  Mode public : compte admin non créé (définir PV_ADMIN_PASSWORD pour l'activer).",
    );
    if (existingRoot) {
      console.log(
        "  ⚠ Un compte « root » existe déjà dans cette base : définir PV_ADMIN_PASSWORD ou le supprimer.",
      );
    }
  } else if (!existingRoot) {
    db.prepare(`
      INSERT INTO users (id, username, password_hash, avatar, level, experience, pokecoins,
        is_admin, created_at, last_seen_at, settings)
      VALUES (?,?,?,?,?,?,?,?,?,?,'{}')
    `).run(
      rootId,
      "root",
      hashPassword(adminPassword || "root"),
      "493",
      100,
      0,
      INFINITE_COINS,
      1,
      now,
      now,
    );
  } else {
    db.prepare(
      "UPDATE users SET is_admin = 1, pokecoins = MAX(pokecoins, ?) WHERE id = ?",
    ).run(INFINITE_COINS, existingRoot.id);
    if (adminPassword) {
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        hashPassword(adminPassword),
        existingRoot.id,
      );
    }
  }

  // Collection de démonstration --------------------------------------------
  // Un compte fraîchement seedé doit déjà montrer une collection vivante.
  const demoOwned = db
    .prepare("SELECT COUNT(*) AS n FROM user_cards WHERE user_id = ?")
    .get(demoId).n;
  if (demoOwned === 0) {
    const starters = [];
    for (const set of SETS) {
      const commons = db
        .prepare(
          `SELECT id FROM cards
           WHERE set_id = ? AND rarity IN ('common', 'uncommon')
           ORDER BY sort_index LIMIT 4`,
        )
        .all(set.id);
      const rare = db
        .prepare(
          `SELECT id FROM cards
           WHERE set_id = ? AND rarity IN ('rare', 'double_rare')
           ORDER BY sort_index LIMIT 1`,
        )
        .get(set.id);
      starters.push(...commons.map((card) => card.id));
      if (rare) starters.push(rare.id);
    }

    const insertOwned = db.prepare(`
      INSERT INTO user_cards (user_id, card_id, quantity, first_obtained_at, last_obtained_at)
      VALUES (?,?,?,?,?)
    `);
    starters.forEach((cardId, index) => {
      insertOwned.run(demoId, cardId, index % 9 === 0 ? 2 : 1, now, now);
    });
    db.prepare(
      `UPDATE users
       SET boosters_opened = ?, new_cards_total = ?, experience = ?, level = ?
       WHERE id = ?`,
    ).run(SETS.length, starters.length, 260, 3, demoId);
  }

  db.exec("COMMIT");
  console.log("\n✓ Seed terminé");
  console.log(`  Base : ${DB_PATH}`);
  console.log("  Compte démo : Dresseur / pokevault");
  if (publicMode) {
    console.log(
      adminPassword
        ? "  Mode public actif : compte admin protégé par PV_ADMIN_PASSWORD."
        : "  Mode public actif : aucun compte administrateur.",
    );
  }
} catch (err) {
  db.exec("ROLLBACK");
  console.error(err);
  process.exit(1);
}

db.close();

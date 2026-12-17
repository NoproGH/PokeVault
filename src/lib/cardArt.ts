import type { CardView, Rarity } from "./types";
import { RARITY_META } from "./ui";

/**
 * Direction artistique des cartes.
 *
 * Les cartes communes et peu communes gardent un cadre de galerie sobre.
 * À partir de « Rare », la carte devient une véritable illustration plein
 * cadre : une scène peinte (générée en SVG, propre à chaque type) sert de
 * décor au Pokémon officiel, avec premier plan, particules et ambiance.
 *
 * Tout est déterministe (seed dérivée de l'identifiant de carte) : une même
 * carte garde toujours la même composition, sans dépendre du hasard du rendu.
 */

export type SceneKind =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export type SceneMood = "day" | "golden" | "dusk" | "night" | "celestial" | "gold";

export type ScenePalette = {
  sky: [string, string, string];
  sun: string;
  far: string;
  mid: string;
  near: string;
  ground: [string, string];
  accent: string;
  accent2: string;
  glow: string;
  cloud: string;
  particle: string;
  foreground: string;
  dark: string;
};

export type SceneSpec = {
  kind: SceneKind;
  mood: SceneMood;
  seed: number;
  palette: ScenePalette;
  flip: boolean;
  sunX: number;
  sunY: number;
  terrainSeed: number;
  poke: {
    x: number;
    y: number;
    width: number;
    scale: number;
    rotate: number;
  };
  /** Graine secondaire pour les particules et les détails. */
  detailSeed: number;
};

const PALETTES: Record<SceneKind, ScenePalette> = {
  normal: {
    sky: ["#3f86cf", "#8ecbf2", "#e2f4ff"],
    sun: "#fff8d8",
    far: "#86b193",
    mid: "#5b926a",
    near: "#3a7050",
    ground: ["#73b15b", "#2d5a35"],
    accent: "#fde68a",
    accent2: "#fca5a5",
    glow: "#fff5cc",
    cloud: "#ffffff",
    particle: "#fffbe6",
    foreground: "#1b3d29",
    dark: "#0e2418",
  },
  fire: {
    sky: ["#220812", "#771d1f", "#f97316"],
    sun: "#ffe08a",
    far: "#5e1a1b",
    mid: "#3c1016",
    near: "#23090e",
    ground: ["#451212", "#140406"],
    accent: "#ffb347",
    accent2: "#ff5a1f",
    glow: "#ff9a3d",
    cloud: "#4b1620",
    particle: "#ffd27a",
    foreground: "#0e0306",
    dark: "#080203",
  },
  water: {
    sky: ["#0d4a78", "#40a8d4", "#cdf3ff"],
    sun: "#fffbe0",
    far: "#2f7fa5",
    mid: "#1c6089",
    near: "#0c3f60",
    ground: ["#1c86ac", "#04253a"],
    accent: "#7dd3fc",
    accent2: "#a7f3d0",
    glow: "#b8f3ff",
    cloud: "#e8fbff",
    particle: "#d9f7ff",
    foreground: "#05243b",
    dark: "#031a2c",
  },
  electric: {
    sky: ["#160d3d", "#3a2b7b", "#9a7cf6"],
    sun: "#fff6a8",
    far: "#3f3278",
    mid: "#2a2058",
    near: "#171034",
    ground: ["#2c1f60", "#09051d"],
    accent: "#fde047",
    accent2: "#67e8f9",
    glow: "#fef08a",
    cloud: "#5b4a9e",
    particle: "#fef08a",
    foreground: "#0a0620",
    dark: "#050317",
  },
  grass: {
    sky: ["#1a5c52", "#5aa67b", "#d9f2b8"],
    sun: "#fff7c2",
    far: "#3b8b6d",
    mid: "#1e6b4f",
    near: "#0f4a36",
    ground: ["#32804f", "#102f21"],
    accent: "#f9a8d4",
    accent2: "#fde68a",
    glow: "#dcffb5",
    cloud: "#eaffd8",
    particle: "#f7ffb5",
    foreground: "#082a20",
    dark: "#04170f",
  },
  ice: {
    sky: ["#0b3560", "#56a4d2", "#dcf4ff"],
    sun: "#ffffff",
    far: "#73a9cb",
    mid: "#3f7fa6",
    near: "#1d5378",
    ground: ["#c3e9fb", "#4b8fb8"],
    accent: "#a5f3fc",
    accent2: "#e0e7ff",
    glow: "#e2f8ff",
    cloud: "#f3fbff",
    particle: "#ffffff",
    foreground: "#123b5c",
    dark: "#061a2c",
  },
  fighting: {
    sky: ["#3f1122", "#ad452c", "#ffb36b"],
    sun: "#fff0c2",
    far: "#7c3b2b",
    mid: "#59261f",
    near: "#371612",
    ground: ["#7e4c28", "#2b150e"],
    accent: "#ffcf70",
    accent2: "#f97316",
    glow: "#ffd08a",
    cloud: "#c46a42",
    particle: "#ffe0a3",
    foreground: "#1b0a07",
    dark: "#100503",
  },
  poison: {
    sky: ["#250d38", "#5a2073", "#c084fc"],
    sun: "#e9d5ff",
    far: "#4d1d6b",
    mid: "#34124a",
    near: "#1e0a2e",
    ground: ["#421e59", "#11061b"],
    accent: "#c084fc",
    accent2: "#86efac",
    glow: "#d8b4fe",
    cloud: "#6b2d8a",
    particle: "#e9d5ff",
    foreground: "#10051a",
    dark: "#080211",
  },
  ground: {
    sky: ["#4a6392", "#d79a62", "#ffe7b0"],
    sun: "#fff3c4",
    far: "#a86c40",
    mid: "#7b4b2b",
    near: "#4b2a18",
    ground: ["#cd8e4d", "#5a341c"],
    accent: "#fbbf24",
    accent2: "#fde68a",
    glow: "#ffe2a0",
    cloud: "#f4c993",
    particle: "#ffe8b0",
    foreground: "#2d190d",
    dark: "#1a0c05",
  },
  flying: {
    sky: ["#0d3a74", "#4b9fe0", "#d9f5ff"],
    sun: "#fff8d6",
    far: "#90c8e8",
    mid: "#5a9fd0",
    near: "#2f6fa8",
    ground: ["#8ccbe0", "#3b7ca2"],
    accent: "#fef08a",
    accent2: "#bae6fd",
    glow: "#e8f8ff",
    cloud: "#ffffff",
    particle: "#ffffff",
    foreground: "#1a4e7a",
    dark: "#082c4a",
  },
  psychic: {
    sky: ["#13083a", "#4a1c94", "#b03bd8"],
    sun: "#f5d0fe",
    far: "#4c2a8a",
    mid: "#2e1a66",
    near: "#180d3d",
    ground: ["#321d70", "#0a0520"],
    accent: "#f0abfc",
    accent2: "#67e8f9",
    glow: "#e9d5ff",
    cloud: "#6d4ac4",
    particle: "#fdf4ff",
    foreground: "#0b0526",
    dark: "#050218",
  },
  bug: {
    sky: ["#0b372a", "#1f6b45", "#b9e36b"],
    sun: "#f7ffb0",
    far: "#3b8a4d",
    mid: "#256b3d",
    near: "#124a2f",
    ground: ["#3d702d", "#102a14"],
    accent: "#d9f99d",
    accent2: "#fbbf24",
    glow: "#e8ffb0",
    cloud: "#7fbe5f",
    particle: "#f5ffb0",
    foreground: "#07200e",
    dark: "#041208",
  },
  rock: {
    sky: ["#1c2740", "#556075", "#cda982"],
    sun: "#ffeac2",
    far: "#6d6c7a",
    mid: "#4b4858",
    near: "#2c2a38",
    ground: ["#705c47", "#221a17"],
    accent: "#fbbf24",
    accent2: "#93c5fd",
    glow: "#ffe1a8",
    cloud: "#dac4a7",
    particle: "#ffe7b8",
    foreground: "#14111c",
    dark: "#09080e",
  },
  ghost: {
    sky: ["#060a1d", "#1d1a4a", "#4c1d95"],
    sun: "#e0e7ff",
    far: "#201f4a",
    mid: "#141330",
    near: "#0b0a1c",
    ground: ["#1d1a3c", "#050410"],
    accent: "#a78bfa",
    accent2: "#67e8f9",
    glow: "#c4b5fd",
    cloud: "#3b3570",
    particle: "#e0e7ff",
    foreground: "#04030d",
    dark: "#020108",
  },
  dragon: {
    sky: ["#100828", "#3a1a6c", "#c2410c"],
    sun: "#ffe4a3",
    far: "#402b6a",
    mid: "#291a4a",
    near: "#160d2e",
    ground: ["#321f4f", "#0a0517"],
    accent: "#fbbf24",
    accent2: "#f97316",
    glow: "#ffd27a",
    cloud: "#6b3a8a",
    particle: "#ffd27a",
    foreground: "#090414",
    dark: "#04020c",
  },
  dark: {
    sky: ["#080513", "#291023", "#7f1d1d"],
    sun: "#fda4af",
    far: "#3a1a2a",
    mid: "#24101d",
    near: "#120810",
    ground: ["#2b1421", "#080307"],
    accent: "#fb7185",
    accent2: "#a78bfa",
    glow: "#fda4af",
    cloud: "#4a1c30",
    particle: "#fecdd3",
    foreground: "#060208",
    dark: "#020105",
  },
  steel: {
    sky: ["#080f1c", "#1d293b", "#8fa3ba"],
    sun: "#e2e8f0",
    far: "#334155",
    mid: "#1e293b",
    near: "#0f172a",
    ground: ["#273345", "#060a11"],
    accent: "#38bdf8",
    accent2: "#fbbf24",
    glow: "#bae6fd",
    cloud: "#64748b",
    particle: "#fde68a",
    foreground: "#060a11",
    dark: "#03060c",
  },
  fairy: {
    sky: ["#5b438c", "#d89dcc", "#ffe8f3"],
    sun: "#fff5d6",
    far: "#b68ac9",
    mid: "#8a5fa8",
    near: "#5c3b7a",
    ground: ["#93bc6e", "#39593a"],
    accent: "#f9a8d4",
    accent2: "#fde68a",
    glow: "#fff0fa",
    cloud: "#ffe0f0",
    particle: "#fff1a8",
    foreground: "#2b1a42",
    dark: "#160b26",
  },
};

const MOODS: Record<SceneKind, SceneMood[]> = {
  normal: ["day", "golden", "dusk"],
  fire: ["dusk", "golden", "celestial"],
  water: ["day", "golden", "dusk"],
  electric: ["night", "celestial", "dusk"],
  grass: ["day", "golden", "dusk"],
  ice: ["day", "dusk", "celestial"],
  fighting: ["golden", "dusk"],
  poison: ["dusk", "night", "celestial"],
  ground: ["day", "golden", "dusk"],
  flying: ["day", "golden", "dusk"],
  psychic: ["night", "celestial"],
  bug: ["day", "golden"],
  rock: ["day", "golden", "dusk"],
  ghost: ["night", "celestial"],
  dragon: ["dusk", "night", "celestial"],
  dark: ["night", "dusk"],
  steel: ["night", "dusk", "golden"],
  fairy: ["day", "golden", "celestial"],
};

const PLACEMENT: Record<SceneKind, { x: number; y: number; width: number; scale: number }> = {
  normal: { x: 0, y: 2, width: 91, scale: 1 },
  fire: { x: 0, y: 2.4, width: 90, scale: 1 },
  water: { x: 0, y: 2.4, width: 90, scale: 1 },
  electric: { x: 0, y: 1.6, width: 90, scale: 1 },
  grass: { x: 0, y: 2.2, width: 90, scale: 1 },
  ice: { x: 0, y: 2.2, width: 90, scale: 1 },
  fighting: { x: 0, y: 2.4, width: 91, scale: 1 },
  poison: { x: 0, y: 2, width: 90, scale: 1 },
  ground: { x: 0, y: 2.4, width: 91, scale: 1 },
  flying: { x: 0, y: -2.8, width: 87, scale: 1.02 },
  psychic: { x: 0, y: 0.4, width: 91, scale: 1 },
  bug: { x: 0, y: 2.2, width: 90, scale: 1 },
  rock: { x: 0, y: 2.4, width: 91, scale: 1 },
  ghost: { x: 0, y: 1.4, width: 90, scale: 1 },
  dragon: { x: 0, y: 0.4, width: 92, scale: 1.02 },
  dark: { x: 0, y: 1.6, width: 90, scale: 1 },
  steel: { x: 0, y: 2.2, width: 90, scale: 1 },
  fairy: { x: 0, y: 2, width: 90, scale: 1 },
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number) {
  let state = seed >>> 0;
  return function next() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isSceneKind(value: string | undefined | null): value is SceneKind {
  return Boolean(value && value in PALETTES);
}

export function sceneKindFor(card: Pick<CardView, "pokemon">): SceneKind {
  const slug = card.pokemon.types[0]?.slug;
  return isSceneKind(slug) ? slug : "normal";
}

export function buildCardScene(
  card: Pick<CardView, "id" | "pokemon" | "rarity" | "variant" | "artworkStyle">,
): SceneSpec {
  const kind = sceneKindFor(card);
  const palette = PALETTES[kind];
  const baseSeed = hashString(`${card.id}:${card.pokemon.pokedexNumber}:${kind}`);
  const rand = mulberry32(baseSeed);
  const detailSeed = Math.floor(rand() * 0xffffffff);

  const rarity: Rarity = card.rarity;
  const order = RARITY_META[rarity].order;
  const shiny = card.variant === "brillante" || card.artworkStyle === "shiny";
  const gold = card.rarity === "secrete" || card.artworkStyle === "gold";

  let mood: SceneMood;
  if (gold) {
    mood = "gold";
  } else if (card.rarity === "illustration_speciale") {
    mood = "celestial";
  } else if (shiny) {
    mood = "golden";
  } else if (card.pokemon.isLegendary || card.pokemon.isMythical) {
    mood = kind === "ghost" || kind === "dark" || kind === "psychic" || kind === "dragon"
      ? "celestial"
      : "golden";
  } else if (card.rarity === "illustration_rare") {
    mood = rand() > 0.45 ? "celestial" : "golden";
  } else if (card.rarity === "ultra_rare") {
    mood = rand() > 0.5 ? "dusk" : "celestial";
  } else {
    const choices = MOODS[kind];
    mood = choices[Math.floor(rand() * choices.length)];
  }

  const placement = PLACEMENT[kind];
  const legendaryBoost =
    card.pokemon.isLegendary || card.pokemon.isMythical ? 1.04 : 1;
  const jitterX = (rand() - 0.5) * 3.2;
  const jitterY = (rand() - 0.5) * 2;
  const jitterRot = (rand() - 0.5) * 2.6;
  const widthJitter = (rand() - 0.5) * 3;
  const sunX = 70 + rand() * 360;
  const sunY = 84 + rand() * 104;

  return {
    kind,
    mood,
    seed: baseSeed,
    palette,
    flip: rand() > 0.5,
    sunX,
    sunY,
    terrainSeed: (baseSeed ^ 0x9e3779b9) >>> 0,
    detailSeed,
    poke: {
      x: Number((placement.x + jitterX).toFixed(2)),
      y: Number((placement.y + jitterY).toFixed(2)),
      width: Number((placement.width + widthJitter).toFixed(2)),
      scale: Number(
        (
          placement.scale *
          legendaryBoost *
          (order >= 5 ? 1.03 : 1) *
          (0.98 + rand() * 0.05)
        ).toFixed(3),
      ),
      rotate: Number(jitterRot.toFixed(2)),
    },
  };
}

export function stageLabel(card: Pick<CardView, "pokemon">): string {
  const chain = card.pokemon.evolutionChain;
  const index = chain.indexOf(card.pokemon.id);
  const stage = index > 0 ? index : card.pokemon.evolutionStage ?? 0;
  if (stage <= 0) return "Base";
  return `Niv. ${Math.min(stage, 2)}`;
}

export function cardHp(card: Pick<CardView, "pokemon">): number {
  const raw = Number(card.pokemon.stats?.hp ?? 60);
  if (!Number.isFinite(raw) || raw <= 0) return 60;
  return Math.round(raw);
}

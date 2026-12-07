import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Rarity, Variant } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RARITY_META: Record<
  Rarity,
  { label: string; short: string; color: string; order: number; stars: number }
> = {
  common: { label: "Commune", short: "C", color: "#b6c2d8", order: 0, stars: 1 },
  uncommon: { label: "Peu commune", short: "PC", color: "#6ee7b7", order: 1, stars: 2 },
  rare: { label: "Rare", short: "R", color: "#7dd3fc", order: 2, stars: 3 },
  double_rare: { label: "Double rare", short: "2R", color: "#c4b5fd", order: 3, stars: 4 },
  ultra_rare: { label: "Ultra rare", short: "UR", color: "#f0abfc", order: 4, stars: 5 },
  illustration_rare: {
    label: "Illustration rare",
    short: "IR",
    color: "#f9a8d4",
    order: 5,
    stars: 5,
  },
  illustration_speciale: {
    label: "Illustration spéciale",
    short: "IS",
    color: "#fde68a",
    order: 6,
    stars: 6,
  },
  secrete: { label: "Secrète", short: "SEC", color: "#fbbf24", order: 7, stars: 7 },
};

export const RARITY_LIST = Object.keys(RARITY_META) as Rarity[];

/**
 * Meilleure carte d'un lot, au sens de la rareté. Une seule implémentation
 * partagée évite les tris complets et les copies divergentes du comparateur.
 */
export function getBestCard<T extends { rarity: Rarity }>(
  cards: readonly T[],
): T | undefined {
  let best: T | undefined;
  for (const card of cards) {
    if (!best || RARITY_META[card.rarity].order > RARITY_META[best.rarity].order) {
      best = card;
    }
  }
  return best;
}

export const VARIANT_META: Record<Variant, { label: string; short: string }> = {
  standard: { label: "Standard", short: "STD" },
  brillante: { label: "Brillante", short: "SHINY" },
  holo: { label: "Holographique", short: "HOLO" },
  alternative: { label: "Alternative", short: "ALT" },
  speciale: { label: "Spéciale", short: "SP" },
};

export const TYPE_COLORS: Record<string, string> = {
  normal: "#cbd5e1",
  fire: "#fb923c",
  water: "#38bdf8",
  electric: "#facc15",
  grass: "#4ade80",
  ice: "#67e8f9",
  fighting: "#f87171",
  poison: "#a78bfa",
  ground: "#d6b370",
  flying: "#93c5fd",
  psychic: "#f472b6",
  bug: "#a3e635",
  rock: "#c8a97e",
  ghost: "#a78bfa",
  dragon: "#818cf8",
  dark: "#94a3b8",
  steel: "#cbd5e1",
  fairy: "#f9a8d4",
};

export function typeColor(slug?: string | null): string {
  return TYPE_COLORS[slug ?? ""] ?? "#cbd5e1";
}

export const GENERATION_LABEL: Record<number, string> = {
  1: "Génération I · Kanto",
  2: "Génération II · Johto",
  3: "Génération III · Hoenn",
  4: "Génération IV · Sinnoh",
  5: "Génération V · Unys",
  6: "Génération VI · Kalos",
  7: "Génération VII · Alola",
  8: "Génération VIII · Galar",
  9: "Génération IX · Paldea",
};

export const GENERATION_SHORT: Record<number, string> = {
  1: "Gen I",
  2: "Gen II",
  3: "Gen III",
  4: "Gen IV",
  5: "Gen V",
  6: "Gen VI",
  7: "Gen VII",
  8: "Gen VIII",
  9: "Gen IX",
};

export function dexNumber(id: number): string {
  return `N°${String(id).padStart(3, "0")}`;
}

export const STAT_LABELS: Record<string, string> = {
  hp: "PV",
  attack: "Attaque",
  defense: "Défense",
  "special-attack": "Atq. Spé.",
  "special-defense": "Déf. Spé.",
  speed: "Vitesse",
};

export function statLabel(key: string): string {
  return STAT_LABELS[key] ?? key;
}

export function cardNumberLabel(card: { cardNumber: number; setTotal: number }) {
  return `${String(card.cardNumber).padStart(3, "0")}/${String(card.setTotal).padStart(3, "0")}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function avatarSprite(id: string | number): string {
  const numeric = Number(id);
  const safe = Number.isFinite(numeric) && numeric > 0 && numeric <= 1025 ? numeric : 25;
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${safe}.png`;
}

/**
 * Illustration officielle « shiny » de PokeAPI. C'est le vrai sprite shiny du
 * Pokémon, pas un filtre colorimétrique appliqué à l'illustration normale.
 */
export function shinyArtworkUrl(pokedexNumber: number): string {
  const numeric = Number(pokedexNumber);
  const safe =
    Number.isFinite(numeric) && numeric > 0 && numeric <= 1025 ? Math.floor(numeric) : 25;
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${safe}.png`;
}

export function artworkFallback(name: string): string {
  const letter = name.trim().charAt(0).toUpperCase() || "?";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0b1120"/></linearGradient></defs><rect width="240" height="240" rx="36" fill="url(#g)"/><circle cx="120" cy="120" r="62" fill="none" stroke="#334155" stroke-width="3"/><text x="120" y="140" font-family="system-ui" font-size="64" font-weight="700" fill="#475569" text-anchor="middle">${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const AVATAR_CHOICES = [25, 133, 6, 9, 3, 150, 151, 197, 448, 493];

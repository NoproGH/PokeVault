import type { Rarity, SlotConfig } from "../types";

export type RateEntry = { rarity: Rarity; chance: number };
export type SlotRates = { slot: number; entries: RateEntry[] };

const ALL_RARITIES: Rarity[] = [
  "common",
  "uncommon",
  "rare",
  "double_rare",
  "ultra_rare",
  "illustration_rare",
  "illustration_speciale",
  "secrete",
];

export function computeSlotRates(slotConfig: SlotConfig[]): SlotRates[] {
  return slotConfig.map((slot) => {
    const total = Object.values(slot.weights).reduce((sum, w) => sum + (w ?? 0), 0);
    const entries = ALL_RARITIES.filter((r) => (slot.weights[r] ?? 0) > 0).map((rarity) => ({
      rarity,
      chance: total > 0 ? ((slot.weights[rarity] ?? 0) / total) * 100 : 0,
    }));
    return { slot: slot.index, entries };
  });
}

/** Probabilité globale, toutes cartes du booster confondues. */
export function computeOverallRates(slotConfig: SlotConfig[]): RateEntry[] {
  if (slotConfig.length === 0) return [];
  const totals = new Map<Rarity, number>();
  for (const slot of computeSlotRates(slotConfig)) {
    for (const entry of slot.entries) {
      totals.set(entry.rarity, (totals.get(entry.rarity) ?? 0) + entry.chance / slotConfig.length);
    }
  }
  return ALL_RARITIES.filter((r) => (totals.get(r) ?? 0) > 0).map((rarity) => ({
    rarity,
    chance: totals.get(rarity) ?? 0,
  }));
}

export function formatChance(value: number): string {
  if (value >= 10) return `${value.toFixed(1).replace(".", ",")} %`;
  if (value >= 1) return `${value.toFixed(2).replace(".", ",")} %`;
  return `${value.toFixed(3).replace(".", ",")} %`;
}

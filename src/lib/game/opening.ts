import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { all, get, run, transaction } from "../db";
import { loadPokemonMap, mapCard, mapSet, type CardRowDb, type SetRowDb } from "../mappers";
import type { OpeningCard, OpeningResult, Rarity, SlotConfig } from "../types";
import { getEconomyConfig, getPityConfig, rarityIndex } from "./stats";
import { GameError, grantXp, xpThreshold } from "./economy";
import { syncMissions } from "./missions";

type PoolCard = { id: string; rarity: Rarity; weight: number };

type OpeningRow = {
  id: string;
  user_id: string;
  booster_id: string;
  opened_at: string;
  request_id: string;
  cost: number;
  pity_before: number;
  pity_after: number;
  new_count: number;
  card_count: number;
  quick_mode: number;
};

const rng = () => randomInt(0, 1_000_000) / 1_000_000;

function weightedPick<T>(items: T[], weightOf: (item: T) => number): T {
  const total = items.reduce((sum, item) => sum + Math.max(0, weightOf(item)), 0);
  if (total <= 0) return items[0];
  let ticket = rng() * total;
  for (const item of items) {
    ticket -= Math.max(0, weightOf(item));
    if (ticket <= 0) return item;
  }
  return items[items.length - 1];
}

function rollRarity(
  slot: SlotConfig,
  isHitSlot: boolean,
  available: Map<Rarity, PoolCard[]>,
  pity: number,
): Rarity {
  const cfg = getPityConfig();
  const minIdx = rarityIndex(cfg.minRarity);
  const entries: { rarity: Rarity; weight: number }[] = [];

  for (const [rarity, base] of Object.entries(slot.weights) as [Rarity, number][]) {
    if (!available.has(rarity) || !base) continue;
    const idx = rarityIndex(rarity);
    if (cfg.enabled && isHitSlot && pity + 1 >= cfg.hardPity && idx < minIdx) continue;
    const over = Math.max(0, pity - cfg.threshold + 1);
    const multiplier = cfg.enabled && idx >= minIdx ? 1 + over * cfg.step : 1;
    entries.push({ rarity, weight: base * multiplier });
  }

  if (entries.length === 0) {
    // Repli : rareté disponible la plus proche du minimum configuré.
    const sorted = [...available.keys()].sort((a, b) => rarityIndex(b) - rarityIndex(a));
    return sorted[sorted.length - 1] ?? "common";
  }

  return weightedPick(entries, (entry) => entry.weight).rarity;
}

function pickCard(
  rarity: Rarity,
  available: Map<Rarity, PoolCard[]>,
  used: Set<string>,
): PoolCard {
  const pool = available.get(rarity) ?? [];
  if (pool.length === 0) {
    const fallback = [...available.values()].flat();
    return weightedPick(fallback, (card) => card.weight);
  }
  const fresh = pool.filter((card) => !used.has(card.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  return weightedPick(candidates, (card) => card.weight);
}

function buildResult(opening: OpeningRow, quickOverride?: boolean): OpeningResult {
  const setRow = get<SetRowDb>("SELECT * FROM booster_sets WHERE id = ?", opening.booster_id);
  if (!setRow) throw new GameError("Booster introuvable.", "NO_SET", 404);
  const set = mapSet(setRow);
  const pokemonMap = loadPokemonMap();
  const rows = all<CardRowDb & { position: number; is_new: number }>(
    `SELECT c.*, r.position, r.is_new
     FROM booster_rewards r JOIN cards c ON c.id = r.card_id
     WHERE r.opening_id = ? ORDER BY r.position`,
    opening.id,
  );
  const quantities = new Map<string, number>();
  for (const row of rows) {
    const q = get<{ quantity: number }>(
      "SELECT quantity FROM user_cards WHERE user_id = ? AND card_id = ?",
      opening.user_id,
      row.id,
    );
    quantities.set(row.id, q?.quantity ?? 0);
  }
  const cards: OpeningCard[] = rows.map((row) => {
    const pokemon = pokemonMap.get(row.pokemon_id);
    if (!pokemon) throw new GameError("Pokémon introuvable.", "NO_POKEMON", 500);
    return {
      ...mapCard(row, pokemon),
      isNew: Boolean(row.is_new),
      position: row.position,
      ownedAfter: quantities.get(row.id) ?? 1,
    };
  });
  const user = get<{ pokecoins: number; level: number; experience: number }>(
    "SELECT pokecoins, level, experience FROM users WHERE id = ?",
    opening.user_id,
  );
  return {
    openingId: opening.id,
    setId: set.id,
    setName: set.name,
    setCode: set.code,
    accent: set.accent,
    accent2: set.accent2,
    cards,
    newCount: opening.new_count,
    duplicateCount: opening.card_count - opening.new_count,
    cost: opening.cost,
    coins: user?.pokecoins ?? 0,
    level: user?.level ?? 1,
    experience: user?.experience ?? 0,
    experienceToNext: xpThreshold(user?.level ?? 1),
    pityBefore: opening.pity_before,
    pityAfter: opening.pity_after,
    completedMissions: [],
    quickMode: quickOverride ?? Boolean(opening.quick_mode),
    openedAt: opening.opened_at,
  };
}

export function openBooster(input: {
  userId: string;
  setId: string;
  requestId: string;
  quick?: boolean;
}): OpeningResult {
  const { userId, setId, requestId } = input;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(requestId)) {
    throw new GameError("Requête invalide.", "BAD_REQUEST", 400);
  }

  return transaction(() => {
    const existing = get<OpeningRow>(
      "SELECT * FROM booster_openings WHERE request_id = ? AND user_id = ?",
      requestId,
      userId,
    );
    if (existing) return buildResult(existing, input.quick);

    const setRow = get<SetRowDb>(
      "SELECT * FROM booster_sets WHERE id = ? AND active = 1",
      setId,
    );
    if (!setRow) throw new GameError("Ce booster n'existe pas.", "NO_SET", 404);
    const set = mapSet(setRow);

    const user = get<{
      id: string;
      pokecoins: number;
      is_admin: number;
      pity_counter: number;
    }>("SELECT id, pokecoins, is_admin, pity_counter FROM users WHERE id = ?", userId);
    if (!user) throw new GameError("Joueur introuvable.", "NO_USER", 404);
    const unlimited = user.is_admin === 1;
    if (!unlimited && user.pokecoins < set.price) {
      throw new GameError(
        "Vous n'avez pas assez de PokéCoins pour ouvrir ce booster.",
        "INSUFFICIENT_FUNDS",
        402,
      );
    }

    const pool = all<PoolCard>(
      `SELECT c.id, c.rarity, bp.weight
       FROM cards c
       JOIN booster_pokemon bp ON bp.booster_id = c.set_id AND bp.pokemon_id = c.pokemon_id
       WHERE c.set_id = ?`,
      set.id,
    );
    if (pool.length === 0) throw new GameError("Booster vide.", "EMPTY_SET", 500);

    const available = new Map<Rarity, PoolCard[]>();
    for (const card of pool) {
      const list = available.get(card.rarity) ?? [];
      list.push(card);
      available.set(card.rarity, list);
    }

    const used = new Set<string>();
    const picked: PoolCard[] = [];
    const slots = set.slotConfig.length > 0 ? set.slotConfig : [];
    for (const slot of slots) {
      const isHit = slot.index === slots.length;
      const rarity = rollRarity(slot, isHit, available, user.pity_counter);
      const card = pickCard(rarity, available, used);
      used.add(card.id);
      picked.push(card);
    }

    const cfg = getPityConfig();
    const minIdx = rarityIndex(cfg.minRarity);
    const bestIdx = Math.max(...picked.map((c) => rarityIndex(c.rarity)));
    const pityAfter = bestIdx >= minIdx ? 0 : user.pity_counter + 1;

    const now = new Date().toISOString();
    const openingId = `opn_${randomUUID()}`;

    if (unlimited) {
      run(
        `UPDATE users
         SET boosters_opened = boosters_opened + 1, pity_counter = ?
         WHERE id = ?`,
        pityAfter,
        userId,
      );
    } else {
      run(
        `UPDATE users
         SET pokecoins = pokecoins - ?, boosters_opened = boosters_opened + 1, pity_counter = ?
         WHERE id = ?`,
        set.price,
        pityAfter,
        userId,
      );
    }
    run(
      `INSERT INTO booster_openings
       (id, user_id, booster_id, opened_at, request_id, cost, pity_before, pity_after,
        new_count, card_count, quick_mode)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      openingId,
      userId,
      set.id,
      now,
      requestId,
      set.price,
      user.pity_counter,
      pityAfter,
      0,
      picked.length,
      input.quick ? 1 : 0,
    );

    let newCount = 0;
    const ownedAfter = new Map<string, number>();
    picked.forEach((card, index) => {
      const existingCard = get<{ quantity: number }>(
        "SELECT quantity FROM user_cards WHERE user_id = ? AND card_id = ?",
        userId,
        card.id,
      );
      if (existingCard) {
        run(
          "UPDATE user_cards SET quantity = quantity + 1, last_obtained_at = ? WHERE user_id = ? AND card_id = ?",
          now,
          userId,
          card.id,
        );
        ownedAfter.set(card.id, existingCard.quantity + 1);
      } else {
        run(
          `INSERT INTO user_cards (user_id, card_id, quantity, first_obtained_at, last_obtained_at)
           VALUES (?,?,1,?,?)`,
          userId,
          card.id,
          now,
          now,
        );
        ownedAfter.set(card.id, 1);
        newCount += 1;
      }
      run(
        "INSERT INTO booster_rewards (opening_id, card_id, position, is_new) VALUES (?,?,?,?)",
        openingId,
        card.id,
        index + 1,
        existingCard ? 0 : 1,
      );
    });

    if (newCount > 0) {
      run("UPDATE users SET new_cards_total = new_cards_total + ? WHERE id = ?", newCount, userId);
    }
    run(
      "UPDATE booster_openings SET new_count = ? WHERE id = ?",
      newCount,
      openingId,
    );

    const economy = getEconomyConfig();
    grantXp(userId, economy.xpPerBooster + newCount * economy.xpPerNewCard);

    const completedMissions = syncMissions(userId);

    const opening = get<OpeningRow>("SELECT * FROM booster_openings WHERE id = ?", openingId);
    if (!opening) throw new GameError("Ouverture introuvable.", "NO_OPENING", 500);
    const result = buildResult(opening, input.quick);
    return {
      ...result,
      cards: result.cards.map((card) => ({
        ...card,
        ownedAfter: ownedAfter.get(card.id) ?? card.ownedAfter,
      })),
      completedMissions,
    };
  });
}

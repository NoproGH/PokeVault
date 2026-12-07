#!/usr/bin/env node
/**
 * PokéVault — import PokéAPI -> data/pokedex.json
 *
 * Usage:
 *   node scripts/import-pokedex.mjs                 # generations 1..4 (493)
 *   node scripts/import-pokedex.mjs --max 151       # limit
 *   node scripts/import-pokedex.mjs --force         # refetch even if cached
 *
 * The resulting snapshot is the single source of truth for the app.
 * The application never calls PokéAPI at render time, so it keeps working
 * when the API is slow or unavailable.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const API = "https://pokeapi.co/api/v2";
const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "data");
const OUT_FILE = path.join(OUT_DIR, "pokedex.json");
const CACHE_DIR = path.join(OUT_DIR, ".cache");

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const MAX = Number(getArg("--max", 493));
const CONCURRENCY = Number(getArg("--concurrency", 20));

const GENERATIONS = [
  { id: 1, region: "Kanto", label: "Génération I", range: [1, 151] },
  { id: 2, region: "Johto", label: "Génération II", range: [152, 251] },
  { id: 3, region: "Hoenn", label: "Génération III", range: [252, 386] },
  { id: 4, region: "Sinnoh", label: "Génération IV", range: [387, 493] },
  { id: 5, region: "Unys", label: "Génération V", range: [494, 649] },
  { id: 6, region: "Kalos", label: "Génération VI", range: [650, 721] },
  { id: 7, region: "Alola", label: "Génération VII", range: [722, 809] },
  { id: 8, region: "Galar", label: "Génération VIII", range: [810, 905] },
  { id: 9, region: "Paldea", label: "Génération IX", range: [906, 1025] },
];

const TYPE_FR_FALLBACK = {
  normal: "Normal", fire: "Feu", water: "Eau", electric: "Électrik", grass: "Plante",
  ice: "Glace", fighting: "Combat", poison: "Poison", ground: "Sol", flying: "Vol",
  psychic: "Psy", bug: "Insecte", rock: "Roche", ghost: "Spectre", dragon: "Dragon",
  dark: "Ténèbres", steel: "Acier", fairy: "Fée",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, attempt = 0) {
  const cacheKey = path.join(CACHE_DIR, url.replace(/^https?:\/\/[^/]+\//, "").replace(/[/?]/g, "_") + ".json");
  if (existsSync(cacheKey)) {
    return JSON.parse(await readFile(cacheKey, "utf8"));
  }
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "PokeVault/1.0 (collection game demo)" },
    });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const json = await res.json();
    await writeFile(cacheKey, JSON.stringify(json));
    return json;
  } catch (err) {
    if (attempt < 3) {
      await sleep(400 * (attempt + 1));
      return fetchJson(url, attempt + 1);
    }
    throw err;
  }
}

function cleanText(text) {
  return text
    .replace(/[\n\f\r]+/g, " ")
    .replace(/\u00ad/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

function pickFrench(entries, key = "flavor_text") {
  const fr = entries.filter((e) => e.language?.name === "fr" || e.language?.name === "fr-FR");
  const chosen = fr.at(-1) ?? entries.at(-1);
  return chosen ? cleanText(chosen[key] ?? chosen.flavor_text ?? "") : "";
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  let done = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index], index);
      done++;
      if (done % 25 === 0) process.stdout.write(`  … ${done}/${items.length}\n`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function flattenChain(chain, out = []) {
  if (!chain) return out;
  out.push({
    id: Number(chain.species.url.split("/").filter(Boolean).at(-1)),
    name: chain.species.name,
    minLevel: chain.evolution_details?.[0]?.min_level ?? null,
  });
  for (const child of chain.evolves_to ?? []) flattenChain(child, out);
  return out;
}

function chainStages(chain, depth = 0, out = {}) {
  if (!chain) return out;
  const id = Number(chain.species.url.split("/").filter(Boolean).at(-1));
  out[id] = depth;
  for (const child of chain.evolves_to ?? []) chainStages(child, depth + 1, out);
  return out;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(CACHE_DIR, { recursive: true });

  console.log(`Import PokéAPI — ${MAX} Pokémon, concurrence ${CONCURRENCY}`);

  const ids = Array.from({ length: MAX }, (_, i) => i + 1);

  // Type translations (cached)
  const typeNames = Object.keys(TYPE_FR_FALLBACK);
  const typeFr = {};
  await mapLimit(typeNames, 6, async (t) => {
    try {
      const data = await fetchJson(`${API}/type/${t}`);
      typeFr[t] = data.names?.find((n) => n.language.name === "fr")?.name ?? TYPE_FR_FALLBACK[t];
    } catch {
      typeFr[t] = TYPE_FR_FALLBACK[t];
    }
  });

  const chainCache = new Map();
  const chainIds = new Set();

  const entries = await mapLimit(ids, CONCURRENCY, async (id) => {
    const [pokemon, species] = await Promise.all([
      fetchJson(`${API}/pokemon/${id}`),
      fetchJson(`${API}/pokemon-species/${id}`),
    ]);

    const chainUrl = species.evolution_chain?.url;
    const chainId = chainUrl ? Number(chainUrl.split("/").filter(Boolean).at(-1)) : null;
    if (chainId) chainIds.add(chainId);

    const gen = GENERATIONS.find((g) => id >= g.range[0] && id <= g.range[1]);

    return {
      id,
      nameEn: species.name,
      nameFr:
        species.names?.find((n) => n.language.name === "fr")?.name ??
        pokemon.name,
      types: pokemon.types
        .sort((a, b) => a.slot - b.slot)
        .map((t) => ({ slug: t.type.name, name: typeFr[t.type.name] ?? t.type.name })),
      generation: gen?.id ?? 9,
      region: gen?.region ?? "Paldea",
      artwork:
        pokemon.sprites?.other?.["official-artwork"]?.front_default ??
        pokemon.sprites?.other?.home?.front_default ??
        pokemon.sprites?.front_default ??
        null,
      sprite: pokemon.sprites?.front_default ?? null,
      height: pokemon.height ?? 0,
      weight: pokemon.weight ?? 0,
      baseExperience: pokemon.base_experience ?? 0,
      stats: Object.fromEntries(
        (pokemon.stats ?? []).map((s) => [s.stat.name, s.base_stat]),
      ),
      abilities: (pokemon.abilities ?? []).map((a) => a.ability.name),
      description: pickFrench(species.flavor_text_entries ?? []),
      genus:
        species.genera?.find((g) => g.language.name === "fr")?.genus ??
        species.genera?.find((g) => g.language.name === "en")?.genus ??
        "",
      color: species.color?.name ?? "gray",
      isLegendary: Boolean(species.is_legendary),
      isMythical: Boolean(species.is_mythical),
      evolutionChainId: chainId,
      chainIds: [],
      evolvesFrom: species.evolves_from_species
        ? Number(species.evolves_from_species.url.split("/").filter(Boolean).at(-1))
        : null,
      hatchCounter: species.hatch_counter ?? null,
    };
  });

  console.log(`Chaînes d'évolution : ${chainIds.size}`);
  const chainList = [...chainIds];
  await mapLimit(chainList, 10, async (chainId) => {
    try {
      const data = await fetchJson(`${API}/evolution-chain/${chainId}`);
      chainCache.set(chainId, data.chain);
    } catch (err) {
      console.warn(`  ! chaîne ${chainId} indisponible`);
    }
  });

  for (const entry of entries) {
    const chain = entry.evolutionChainId ? chainCache.get(entry.evolutionChainId) : null;
    if (!chain) continue;
    const flat = flattenChain(chain).filter((p) => p.id <= MAX);
    entry.chainIds = flat.map((p) => p.id);
    const stages = chainStages(chain);
    entry.evolutionStage = stages[entry.id] ?? 0;
  }

  entries.sort((a, b) => a.id - b.id);
  const payload = {
    source: "https://pokeapi.co",
    importedAt: new Date().toISOString(),
    count: entries.length,
    generations: GENERATIONS,
    typeNames: typeFr,
    pokemon: entries,
  };

  await writeFile(OUT_FILE, JSON.stringify(payload, null, 2));
  console.log(`✓ ${entries.length} Pokémon écrits dans ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  Filter,
  Layers,
  Package,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { CardView } from "@/lib/types";
import { RARITY_LIST, RARITY_META, cn, formatNumber } from "@/lib/ui";
import { PokemonCard } from "@/components/PokemonCard";
import { CardDetailContent } from "@/components/collection/CardDetail";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/Progress";

type SetOption = { id: string; name: string; code: string; accent: string; accent2: string };

type OwnFilter = "owned" | "all" | "new" | "dupes" | "missing";
type SortKey = "recent" | "rarity" | "dex" | "name" | "set";

const OWN_FILTERS: { id: OwnFilter; label: string }[] = [
  { id: "owned", label: "Possédées" },
  { id: "all", label: "Toutes" },
  { id: "new", label: "Nouvelles" },
  { id: "dupes", label: "Doublons" },
  { id: "missing", label: "Manquantes" },
];

const SORTS: { id: SortKey; label: string }[] = [
  { id: "recent", label: "Plus récentes" },
  { id: "rarity", label: "Rareté" },
  { id: "dex", label: "N° Pokédex" },
  { id: "name", label: "Nom A → Z" },
  { id: "set", label: "Série" },
];

const TYPE_LABELS: Record<string, string> = {
  normal: "Normal",
  fire: "Feu",
  water: "Eau",
  electric: "Électrik",
  grass: "Plante",
  ice: "Glace",
  fighting: "Combat",
  poison: "Poison",
  ground: "Sol",
  flying: "Vol",
  psychic: "Psy",
  bug: "Insecte",
  rock: "Roche",
  ghost: "Spectre",
  dragon: "Dragon",
  dark: "Ténèbres",
  steel: "Acier",
  fairy: "Fée",
};

const GENERATIONS = [
  { id: "1", label: "Gén. I · Kanto" },
  { id: "2", label: "Gén. II · Johto" },
  { id: "3", label: "Gén. III · Hoenn" },
  { id: "4", label: "Gén. IV · Sinnoh" },
];

function isNew(card: CardView) {
  if (!card.firstObtainedAt) return false;
  return Date.now() - new Date(card.firstObtainedAt).getTime() < 7 * 86_400_000;
}

export function CollectionBrowser({
  cards,
  sets,
  nameMap,
  favoriteCardId,
  initial,
}: {
  cards: CardView[];
  sets: SetOption[];
  nameMap: Record<number, string>;
  favoriteCardId?: string | null;
  initial: {
    q?: string;
    type?: string;
    gen?: string;
    rarity?: string;
    set?: string;
    variant?: string;
    sort?: string;
    own?: string;
    card?: string;
  };
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initial.q ?? "");
  const [type, setType] = useState(initial.type ?? "");
  const [gen, setGen] = useState(initial.gen ?? "");
  const [rarity, setRarity] = useState(initial.rarity ?? "");
  const [setId, setSetId] = useState(initial.set ?? "");
  const [variant, setVariant] = useState(initial.variant ?? "");
  const [sort, setSort] = useState<SortKey>((initial.sort as SortKey) ?? "recent");
  const [own, setOwn] = useState<OwnFilter>((initial.own as OwnFilter) ?? "owned");
  const [visible, setVisible] = useState(60);
  const [selected, setSelected] = useState<string | null>(initial.card ?? null);

  const ownedCount = useMemo(() => cards.filter((c) => (c.quantity ?? 0) > 0).length, [cards]);
  const totalCards = cards.length;
  const totalCopies = useMemo(
    () => cards.reduce((sum, card) => sum + (card.quantity ?? 0), 0),
    [cards],
  );

  const types = useMemo(() => {
    const set = new Set<string>();
    for (const card of cards) for (const t of card.pokemon.types) set.add(t.slug);
    return [...set].sort();
  }, [cards]);

  const activeFilters =
    (type ? 1 : 0) +
    (gen ? 1 : 0) +
    (rarity ? 1 : 0) +
    (setId ? 1 : 0) +
    (variant ? 1 : 0) +
    (own !== "owned" ? 1 : 0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = cards.filter((card) => {
      const qty = card.quantity ?? 0;
      if (own === "owned" && qty <= 0) return false;
      if (own === "missing" && qty > 0) return false;
      if (own === "dupes" && qty <= 1) return false;
      if (own === "new" && !isNew(card)) return false;
      if (type && !card.pokemon.types.some((t) => t.slug === type)) return false;
      if (gen && String(card.pokemon.generation) !== gen) return false;
      if (rarity && card.rarity !== rarity) return false;
      if (setId && card.setId !== setId) return false;
      if (variant && card.variant !== variant) return false;
      if (needle) {
        const haystack = `${card.pokemon.nameFr} ${card.pokemon.nameEn} ${card.setCode ?? ""} ${
          card.setName ?? ""
        }`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      switch (sort) {
        case "rarity":
          return RARITY_META[b.rarity].order - RARITY_META[a.rarity].order;
        case "dex":
          return a.pokemon.pokedexNumber - b.pokemon.pokedexNumber;
        case "name":
          return a.pokemon.nameFr.localeCompare(b.pokemon.nameFr, "fr");
        case "set":
          return (a.setCode ?? "").localeCompare(b.setCode ?? "") || a.sortIndex - b.sortIndex;
        default:
          return (b.firstObtainedAt ?? "").localeCompare(a.firstObtainedAt ?? "");
      }
    });
  }, [cards, own, type, gen, rarity, setId, variant, query, sort]);

  useEffect(() => {
    setVisible(60);
  }, [query, type, gen, rarity, setId, variant, sort, own]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (type) params.set("type", type);
    if (gen) params.set("gen", gen);
    if (rarity) params.set("rarity", rarity);
    if (setId) params.set("set", setId);
    if (variant) params.set("variant", variant);
    if (sort !== "recent") params.set("sort", sort);
    if (own !== "owned") params.set("own", own);
    if (selected) params.set("card", selected);
    const search = params.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }, [query, type, gen, rarity, setId, variant, sort, own, selected]);

  const selectedCard = selected ? cards.find((card) => card.id === selected) ?? null : null;

  function resetFilters() {
    setQuery("");
    setType("");
    setGen("");
    setRarity("");
    setSetId("");
    setVariant("");
    setOwn("owned");
    setSort("recent");
  }

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-violet-300/70">
            Votre vault
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Collection
          </h1>
          <p className="mt-2 text-sm text-mist-400">
            {formatNumber(ownedCount)} cartes différentes · {formatNumber(totalCopies)} exemplaires
            sur {formatNumber(totalCards)} cartes existantes.
          </p>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <Layers size={12} className="text-violet-300" />
              Complétion
            </span>
            <span className="tabular-nums">
              {totalCards > 0 ? Math.round((ownedCount / totalCards) * 100) : 0} %
            </span>
          </div>
          <ProgressBar value={ownedCount} max={totalCards || 1} height={6} />
        </div>
      </header>

      <div className="pv-glass rounded-3xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un Pokémon…"
              className="pv-input pv-input-search h-11 text-sm"
              aria-label="Rechercher dans la collection"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mist-500 transition hover:text-white"
                aria-label="Effacer la recherche"
              >
                <X size={14} />
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <ArrowDownUp
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist-500"
              />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="pv-select h-11 w-full pl-8 pr-8 text-xs sm:w-[168px]"
                aria-label="Trier la collection"
              >
                {SORTS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {activeFilters > 0 ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-rose-300/25 bg-rose-400/10 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20"
              >
                <Filter size={13} />
                {activeFilters}
                <X size={12} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="pv-scroll-x mt-3 flex gap-1.5 pb-0.5">
          {OWN_FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setOwn(option.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                own === option.id
                  ? "border-violet-300/50 bg-violet-400/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/20 hover:text-white",
              )}
              aria-pressed={own === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 max-[359px]:grid-cols-1 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="pv-select h-9 w-full min-w-0 pl-3 text-[11px] sm:w-auto"
            aria-label="Filtrer par type"
          >
            <option value="">Tous les types</option>
            {types.map((slug) => (
              <option key={slug} value={slug}>
                {TYPE_LABELS[slug] ?? slug}
              </option>
            ))}
          </select>
          <select
            value={gen}
            onChange={(event) => setGen(event.target.value)}
            className="pv-select h-9 shrink-0 px-3 text-[11px]"
            aria-label="Filtrer par génération"
          >
            <option value="">Toutes générations</option>
            {GENERATIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={rarity}
            onChange={(event) => setRarity(event.target.value)}
            className="pv-select h-9 w-full min-w-0 pl-3 text-[11px] sm:w-auto"
            aria-label="Filtrer par rareté"
          >
            <option value="">Toutes raretés</option>
            {RARITY_LIST.map((key) => (
              <option key={key} value={key}>
                {RARITY_META[key].label}
              </option>
            ))}
          </select>
          <select
            value={setId}
            onChange={(event) => setSetId(event.target.value)}
            className="pv-select h-9 w-full min-w-0 pl-3 text-[11px] sm:w-auto"
            aria-label="Filtrer par série"
          >
            <option value="">Toutes les séries</option>
            {sets.map((set) => (
              <option key={set.id} value={set.id}>
                {set.name}
              </option>
            ))}
          </select>
          <select
            value={variant}
            onChange={(event) => setVariant(event.target.value)}
            className="pv-select col-span-2 h-9 w-full min-w-0 pl-3 text-[11px] max-[359px]:col-span-1 sm:col-span-1 sm:w-auto"
            aria-label="Filtrer par variante"
          >
            <option value="">Toutes variantes</option>
            <option value="standard">Standard</option>
            <option value="brillante">Brillante</option>
            <option value="holo">Holographique</option>
            <option value="alternative">Alternative</option>
            <option value="speciale">Spéciale</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-mist-400">
          {formatNumber(filtered.length)} carte{filtered.length > 1 ? "s" : ""}
          {filtered.length !== totalCards ? ` sur ${formatNumber(totalCards)}` : ""}
        </p>
        <p className="hidden text-[11px] text-mist-500 sm:block">
          Astuce : cliquez sur une carte pour l&apos;agrandir, l&apos;incliner et voir son dos.
        </p>
      </div>

      {filtered.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filtered.slice(0, visible).map((card) => {
              const qty = card.quantity ?? 0;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSelected(card.id)}
                  className="group relative text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 focus-visible:ring-offset-2 focus-visible:ring-offset-vault-950 rounded-2xl"
                  aria-label={`Voir ${card.pokemon.nameFr}`}
                >
                  <PokemonCard
                    card={card}
                    quantity={qty}
                    locked={qty === 0}
                    interactive
                    isNew={isNew(card)}
                  />
                </button>
              );
            })}
          </div>
          {visible < filtered.length ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisible((value) => value + 60)}
                className="pv-btn pv-btn-ghost h-11 px-6 text-sm"
              >
                Afficher plus ({formatNumber(filtered.length - visible)} restantes)
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="pv-glass flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-violet-300">
            {own === "missing" ? <Package size={26} /> : <Search size={26} />}
          </span>
          <p className="mt-4 font-display text-lg font-bold text-white">
            {own === "missing"
              ? "Toutes les cartes sont découvertes"
              : "Aucune carte ne correspond"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-mist-400">
            {own === "missing"
              ? "Félicitations, votre collection est complète pour ces filtres."
              : "Essayez d'élargir vos filtres ou de modifier votre recherche."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="pv-btn pv-btn-primary mt-5 h-10 px-5 text-sm"
          >
            <Sparkles size={14} /> Réinitialiser les filtres
          </button>
        </div>
      )}

      <Modal
        open={Boolean(selectedCard)}
        onClose={() => {
          setSelected(null);
          router.refresh();
        }}
        size="xl"
        labelledBy="card-detail-title"
      >
        {selectedCard ? (
          <CardDetailContent
            card={selectedCard}
            nameMap={nameMap}
            favoriteCardId={favoriteCardId}
          />
        ) : null}
      </Modal>
    </div>
  );
}

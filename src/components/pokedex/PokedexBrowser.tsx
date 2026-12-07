"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookOpen, Search, Sparkles, X } from "lucide-react";
import type { PokedexEntry } from "@/lib/queries";
import { GENERATION_SHORT, RARITY_META, cn, dexNumber, formatNumber, typeColor } from "@/lib/ui";
import { Artwork } from "@/components/ui/Artwork";
import { ProgressBar, ProgressRing } from "@/components/ui/Progress";

type Status = "all" | "discovered" | "missing";

const STATUS_FILTERS: { id: Status; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "discovered", label: "Découverts" },
  { id: "missing", label: "À découvrir" },
];

export function PokedexBrowser({
  entries,
  progress,
}: {
  entries: PokedexEntry[];
  progress: { generation: number; total: number; discovered: number }[];
}) {
  const [query, setQuery] = useState("");
  const [gen, setGen] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("all");

  const discovered = useMemo(
    () => entries.filter((entry) => entry.discovered).length,
    [entries],
  );
  const percent = entries.length ? Math.round((discovered / entries.length) * 100) : 0;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (gen !== null && entry.pokemon.generation !== gen) return false;
      if (status === "discovered" && !entry.discovered) return false;
      if (status === "missing" && entry.discovered) return false;
      if (needle) {
        const haystack = `${entry.pokemon.nameFr} ${entry.pokemon.nameEn} ${entry.pokemon.pokedexNumber}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [entries, gen, status, query]);

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300/70">
            Encyclopédie vivante
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Pokédex
          </h1>
          <p className="mt-2 text-sm text-mist-400">
            {formatNumber(discovered)} Pokémon découverts sur {formatNumber(entries.length)} ·
            générations I à IV.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <ProgressRing value={percent} size={62} stroke={6}>
            <span className="text-[11px] font-bold text-white">{percent}%</span>
          </ProgressRing>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-mist-500">
              Complétion
            </p>
            <p className="font-display text-lg font-extrabold text-white">
              {formatNumber(discovered)}
              <span className="text-xs font-semibold text-mist-500"> / {entries.length}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {progress.map((entry) => (
          <button
            key={entry.generation}
            type="button"
            onClick={() => setGen((current) => (current === entry.generation ? null : entry.generation))}
            className={cn(
              "rounded-2xl border p-3 text-left transition",
              gen === entry.generation
                ? "border-violet-300/50 bg-violet-400/12"
                : "border-white/[0.07] bg-white/[0.025] hover:border-white/15",
            )}
            aria-pressed={gen === entry.generation}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-mist-400">
                {GENERATION_SHORT[entry.generation]}
              </span>
              <span className="text-[10px] font-bold tabular-nums text-white">
                {entry.discovered}/{entry.total}
              </span>
            </div>
            <ProgressBar
              value={entry.discovered}
              max={entry.total || 1}
              height={4}
              className="mt-2"
            />
          </button>
        ))}
      </div>

      <div className="pv-glass rounded-3xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un Pokémon ou un numéro…"
              className="pv-input h-11 pl-10 pr-9 text-sm"
              aria-label="Rechercher dans le Pokédex"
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
          <div className="flex gap-1.5">
            {STATUS_FILTERS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatus(option.id)}
                className={cn(
                  "flex-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition sm:flex-none",
                  status === option.id
                    ? "border-cyan-300/40 bg-cyan-400/15 text-cyan-100"
                    : "border-white/10 bg-white/[0.03] text-mist-400 hover:text-white",
                )}
                aria-pressed={status === option.id}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        {gen !== null ? (
          <button
            type="button"
            onClick={() => setGen(null)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-400/15 px-2.5 py-1 text-[10px] font-semibold text-violet-100"
          >
            {GENERATION_SHORT[gen]} <X size={11} />
          </button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
          {filtered.map((entry) => (
            <Link
              key={entry.pokemon.id}
              href={`/pokedex/${entry.pokemon.id}`}
              className={cn(
                "group relative overflow-hidden rounded-2xl border p-2 text-center transition",
                entry.discovered
                  ? "border-white/[0.08] bg-white/[0.03] hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
                  : "border-white/[0.05] bg-white/[0.015] hover:border-white/12",
              )}
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-14 opacity-25 blur-2xl transition group-hover:opacity-45"
                style={{
                  background: entry.discovered
                    ? typeColor(entry.pokemon.types[0]?.slug)
                    : "transparent",
                }}
              />
              <div className="relative mx-auto aspect-square w-full max-w-[92px]">
                {entry.discovered ? (
                  <Artwork
                    src={entry.pokemon.artworkUrl}
                    name={entry.pokemon.nameFr}
                    className="size-full object-contain transition duration-300 group-hover:scale-110"
                  />
                ) : (
                  <div className="grid size-full place-items-center">
                    <Artwork
                      src={entry.pokemon.artworkUrl}
                      name="?"
                      className="size-full object-contain opacity-30 brightness-0"
                    />
                  </div>
                )}
              </div>
              <p className="relative mt-0.5 text-[9px] font-bold tabular-nums text-mist-500">
                {dexNumber(entry.pokemon.pokedexNumber)}
              </p>
              <p
                className={cn(
                  "relative truncate text-[11px] font-semibold",
                  entry.discovered ? "text-white" : "text-mist-500",
                )}
              >
                {entry.discovered ? entry.pokemon.nameFr : "???"}
              </p>
              {entry.discovered ? (
                <p className="relative mt-0.5 flex items-center justify-center gap-1 text-[9px] font-semibold text-mist-500">
                  <span
                    className="size-1 rounded-full"
                    style={{
                      background: entry.bestRarity
                        ? RARITY_META[entry.bestRarity].color
                        : "#475569",
                    }}
                  />
                  {entry.cardCount} carte{entry.cardCount > 1 ? "s" : ""}
                </p>
              ) : (
                <p className="relative mt-0.5 text-[9px] font-medium text-mist-600">Inconnu</p>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="pv-glass flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan-300">
            <BookOpen size={26} />
          </span>
          <p className="mt-4 font-display text-lg font-bold text-white">Aucun Pokémon trouvé</p>
          <p className="mt-1 max-w-sm text-sm text-mist-400">
            Modifiez votre recherche ou ouvrez de nouveaux boosters pour compléter le Pokédex.
          </p>
          <Link href="/boosters" className="pv-btn pv-btn-primary mt-5 h-10 px-5 text-sm">
            <Sparkles size={14} /> Ouvrir un booster
          </Link>
        </div>
      )}
    </div>
  );
}

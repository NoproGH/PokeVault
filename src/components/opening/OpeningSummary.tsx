"use client";

import Link from "next/link";
import { Check, Home, Layers, Loader2, RotateCcw, Sparkles, Zap } from "lucide-react";
import type { OpeningResult, PityConfig } from "@/lib/types";
import type { SetSummary } from "@/lib/queries";
import { RARITY_META, getBestCard } from "@/lib/ui";
import { formatCoins } from "@/lib/coins";
import { PokemonCard } from "@/components/PokemonCard";
import { Pokecoin } from "@/components/ui/Pokecoin";

export function OpeningSummary({
  set,
  result,
  pity,
  busy,
  onOpenAgain,
}: {
  set: SetSummary;
  result: OpeningResult;
  pity: PityConfig;
  busy: boolean;
  onOpenAgain: () => void;
}) {
  const bestCard = getBestCard(result.cards);

  const stats = [
    {
      label: "Nouvelles cartes",
      value: result.newCount,
      color: "#6ee7b7",
      icon: Sparkles,
      sub: "",
    },
    { label: "Doublons", value: result.duplicateCount, color: "#c4b5fd", icon: Layers, sub: "" },
    {
      label: "Meilleure rareté",
      value: bestCard ? RARITY_META[bestCard.rarity].short : "—",
      color: bestCard ? RARITY_META[bestCard.rarity].color : "#fff",
      icon: Zap,
      // Le code court (2R, IS…) est rappelé en clair pour rester lisible.
      sub: bestCard ? RARITY_META[bestCard.rarity].label : "",
    },
    { label: "Solde", value: formatCoins(result.coins), color: "#fbbf24", icon: Pokecoin, sub: "" },
  ];

  return (
    <div className="pv-stage relative overflow-hidden rounded-[2rem] border border-white/10 p-5 sm:p-7">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(80% 60% at 50% 0%, ${set.accent}30, transparent 60%)`,
        }}
      />
      <div className="relative text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200">
          <Check size={12} /> Ouverture terminée
        </span>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Résumé d&apos;ouverture
        </h2>
        <p className="mt-1 text-xs text-mist-400">
          {set.name} · {result.cards.length} cartes · {result.newCount} nouvelle
          {result.newCount > 1 ? "s" : ""}
        </p>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-3"
          >
            <div className="flex items-center gap-1.5 text-mist-500">
              <stat.icon size={13} style={{ color: stat.color }} />
              <span className="text-[9px] font-bold uppercase tracking-[0.14em]">
                {stat.label}
              </span>
            </div>
            <p
              className="mt-1 font-display text-xl font-extrabold tabular-nums"
              style={{ color: stat.color }}
            >
              {stat.value}
            </p>
            {stat.sub ? (
              <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-mist-500">
                {stat.sub}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      {result.completedMissions.length > 0 ? (
        <p className="relative mt-3 rounded-xl border border-violet-300/20 bg-violet-400/10 px-3 py-2 text-center text-[11px] font-medium text-violet-100">
          {result.completedMissions.length} mission
          {result.completedMissions.length > 1 ? "s" : ""} validée
          {result.completedMissions.length > 1 ? "s" : ""} — récupérez vos récompenses dans
          l&apos;onglet Missions.
        </p>
      ) : null}

      <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {result.cards.map((card, index) => (
          <div
            key={`${card.id}-${index}`}
            className="pv-summary-card"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <PokemonCard
              card={card}
              quantity={card.ownedAfter}
              isNew={card.isNew}
              interactive={false}
            />
            <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
              <span
                className="truncate text-[9px] font-bold uppercase tracking-[0.1em]"
                style={{ color: RARITY_META[card.rarity].color }}
              >
                {RARITY_META[card.rarity].label}
              </span>
              {!card.isNew ? (
                <span className="shrink-0 rounded-full bg-white/8 px-1.5 py-0.5 text-[9px] font-semibold text-mist-300">
                  ×{card.ownedAfter}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="relative mt-6 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onOpenAgain}
            disabled={busy || result.coins < set.price}
            className="pv-btn pv-btn-primary h-11 px-5 text-sm disabled:opacity-50"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={15} />}
            Ouvrir à nouveau
            <span className="inline-flex items-center gap-1 rounded-full bg-vault-950/20 px-1.5 py-0.5 text-[10px] font-bold">
              <Pokecoin size={11} /> {set.price}
            </span>
          </button>
          <Link href="/collection" className="pv-btn pv-btn-ghost h-11 px-5 text-sm">
            <Layers size={15} /> Collection
          </Link>
          <Link href="/" className="pv-btn pv-btn-ghost h-11 px-5 text-sm">
            <Home size={15} /> Accueil
          </Link>
        </div>
        {result.coins < set.price ? (
          <p className="text-center text-[11px] text-rose-300">
            Solde insuffisant pour une nouvelle ouverture.{" "}
            <Link href="/missions" className="underline underline-offset-2">
              Récupérer des PokéCoins
            </Link>
          </p>
        ) : (
          <p className="text-center text-[10px] text-mist-500">
            Solde restant : {formatCoins(result.coins)} PokéCoins · Protection malchance{" "}
            {result.pityAfter}/{pity.hardPity}
          </p>
        )}
      </div>
    </div>
  );
}

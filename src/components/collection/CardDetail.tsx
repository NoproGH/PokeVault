"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Layers, Loader2, Ruler, Sparkles, Star, Weight } from "lucide-react";
import type { CardView } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import {
  RARITY_META,
  VARIANT_META,
  cardNumberLabel,
  dexNumber,
  formatNumber,
  statLabel,
  typeColor,
} from "@/lib/ui";
import { CardViewer } from "@/components/collection/CardViewer";

export function CardDetailContent({
  card,
  nameMap,
  favoriteCardId,
}: {
  card: CardView;
  nameMap: Record<number, string>;
  favoriteCardId?: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [favorite, setFavorite] = useState(favoriteCardId === card.id);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const rarity = RARITY_META[card.rarity];
  const quantity = card.quantity ?? 0;

  async function toggleFavorite() {
    if (savingFavorite || quantity === 0) return;
    setSavingFavorite(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favoriteCardId: favorite ? null : card.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Enregistrement impossible.");
      setFavorite((value) => !value);
      toast(
        favorite ? "Signature retirée" : "Carte signature définie",
        "reward",
        favorite
          ? "Votre profil affichera à nouveau votre dernière carte obtenue."
          : `${card.pokemon.nameFr} sera mis en avant sur votre profil.`,
      );
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Erreur inattendue.", "error");
    } finally {
      setSavingFavorite(false);
    }
  }
  const chain = card.pokemon.evolutionChain.length
    ? card.pokemon.evolutionChain
    : [card.pokemon.id];
  const statEntries = Object.entries(card.pokemon.stats).slice(0, 6);

  return (
    <div className="grid gap-6 p-5 pt-16 sm:p-7 lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-8">
      <div className="mx-auto w-full max-w-[340px] lg:sticky lg:top-4">
        <CardViewer card={card} />
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-mist-500">
            En votre possession
          </span>
          <span className="font-display text-lg font-extrabold tabular-nums text-white">
            ×{quantity}
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-mist-500">
            {dexNumber(card.pokemon.pokedexNumber)}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ color: rarity.color, background: `${rarity.color}18` }}
          >
            {rarity.label}
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-300">
            {VARIANT_META[card.variant].label}
          </span>
        </div>

        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {card.pokemon.nameFr}
        </h2>
        <p className="mt-0.5 text-xs font-medium text-mist-500">
          {card.pokemon.nameEn} · {card.pokemon.genus || card.pokemon.region}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {card.pokemon.types.map((type) => (
            <span
              key={type.slug}
              className="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em]"
              style={{
                color: typeColor(type.slug),
                background: `${typeColor(type.slug)}18`,
                border: `1px solid ${typeColor(type.slug)}35`,
              }}
            >
              {type.name}
            </span>
          ))}
          {card.pokemon.isLegendary ? (
            <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-200">
              Légendaire
            </span>
          ) : null}
          {card.pokemon.isMythical ? (
            <span className="rounded-full border border-fuchsia-300/30 bg-fuchsia-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-fuchsia-200">
              Fabuleux
            </span>
          ) : null}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-mist-300/85">
          {card.pokemon.description || "Aucune description disponible pour ce Pokémon."}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { icon: Layers, label: "Série", value: card.setCode ?? card.setId },
            { icon: Sparkles, label: "Carte", value: cardNumberLabel(card) },
            {
              icon: Ruler,
              label: "Taille",
              value: `${(card.pokemon.height / 10).toFixed(1)} m`,
            },
            {
              icon: Weight,
              label: "Poids",
              value: `${(card.pokemon.weight / 10).toFixed(1)} kg`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
            >
              <item.icon size={13} className="text-mist-500" />
              <p className="mt-1 truncate font-display text-sm font-bold text-white">
                {item.value}
              </p>
              <p className="text-[10px] text-mist-500">{item.label}</p>
            </div>
          ))}
        </div>

        {statEntries.length > 0 ? (
          <div className="mt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-mist-500">
              Statistiques de base
            </p>
            <div className="mt-2 space-y-1.5">
              {statEntries.map(([key, value]) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-mist-400">
                    {statLabel(key)}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300"
                      style={{ width: `${Math.min(100, (Number(value) / 255) * 100)}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-[10px] font-bold tabular-nums text-white">
                    {formatNumber(Number(value))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-mist-500">
            Chaîne d&apos;évolution
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {chain.map((id, index) => (
              <span key={id} className="flex items-center gap-1.5">
                {index > 0 ? <span className="text-mist-600">→</span> : null}
                <Link
                  href={`/pokedex/${id}`}
                  className={
                    id === card.pokemon.id
                      ? "rounded-full border border-violet-300/40 bg-violet-400/15 px-2.5 py-1 text-[11px] font-bold text-violet-100"
                      : "rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-mist-300 transition hover:border-white/20 hover:text-white"
                  }
                >
                  {nameMap[id] ?? `N°${id}`}
                </Link>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {quantity > 0 ? (
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={savingFavorite}
              className={
                favorite
                  ? "pv-btn h-10 border border-amber-300/40 bg-amber-400/15 px-4 text-xs text-amber-100"
                  : "pv-btn pv-btn-ghost h-10 px-4 text-xs"
              }
              aria-pressed={favorite}
            >
              {savingFavorite ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Star size={14} className={favorite ? "fill-current" : undefined} />
              )}
              {favorite ? "Retirer la signature" : "Définir en signature"}
            </button>
          ) : null}
          <Link
            href={`/pokedex/${card.pokemon.id}`}
            className="pv-btn pv-btn-ghost h-10 px-4 text-xs"
          >
            Fiche Pokédex <ArrowUpRight size={14} />
          </Link>
          {card.setId ? (
            <Link
              href={`/boosters/${card.setId}`}
              className="pv-btn pv-btn-ghost h-10 px-4 text-xs"
            >
              Voir la série <ArrowUpRight size={14} />
            </Link>
          ) : null}
        </div>

        {card.firstObtainedAt ? (
          <p className="mt-4 text-[10px] text-mist-600">
            Première obtention :{" "}
            {new Intl.DateTimeFormat("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date(card.firstObtainedAt))}
          </p>
        ) : null}
      </div>
    </div>
  );
}

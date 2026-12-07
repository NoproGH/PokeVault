"use client";

import Link from "next/link";
import {
  ChevronRight,
  Hand,
  Loader2,
  Package,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import type { PityConfig } from "@/lib/types";
import type { SetSummary } from "@/lib/queries";
import { cn } from "@/lib/ui";
import { formatCoins, isInfiniteCoins } from "@/lib/coins";
import { BoosterCarousel } from "./BoosterCarousel";
import { RatesButton } from "@/components/game/RatesButton";
import { Pokecoin } from "@/components/ui/Pokecoin";

/**
 * Étape 1 : choix du booster dans le carrousel. Le solde, la protection
 * malchance et le prix sont toujours ceux de la série réellement sélectionnée.
 */
export function BoosterSelection({
  sets,
  currentSetId,
  activeIndex,
  onSelect,
  pity,
  coins,
  quick,
  busy,
  error,
  reduced,
  onStart,
  onNavigate,
}: {
  sets: SetSummary[];
  currentSetId: string;
  activeIndex: number;
  onSelect: (index: number) => void;
  pity: PityConfig;
  coins: number;
  quick: boolean;
  busy: boolean;
  error: string | null;
  reduced: boolean;
  onStart: () => void;
  onNavigate: (setId: string) => void;
}) {
  const activeSet = sets[activeIndex] ?? sets[0];
  const isCurrent = activeSet.id === currentSetId;
  const canAfford = coins >= activeSet.price;

  return (
    <section className="pv-open-stage pv-selection-stage">
      <div className="pointer-events-none absolute inset-0 pv-rays opacity-15" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-violet-500/10 to-transparent" />

      <header className="relative z-10 w-full text-center">
        <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-violet-200/80">
          <Sparkles size={11} /> Cérémonie d&apos;ouverture
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Choisissez votre booster
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-mist-400">
          Faites glisser le carrousel, puis manipulez l&apos;enveloppe avant de la
          déchirer. Le tirage est scellé côté serveur.
        </p>
      </header>

      <div className="relative z-10 my-1 flex w-full flex-1 items-center">
        <BoosterCarousel
          sets={sets}
          index={activeIndex}
          onChange={onSelect}
          reduced={reduced}
        />
      </div>

      <div className="relative z-10 w-full max-w-xl space-y-3">
        <div className="pv-selection-setcard flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
              <span className="size-1.5 rounded-full" style={{ background: activeSet.accent }} />
              {activeSet.code} · {activeSet.theme}
            </p>
            <p className="mt-0.5 truncate font-display text-sm font-bold text-white">
              {activeSet.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-100">
              <Pokecoin size={13} /> {formatCoins(coins)}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-mist-300">
              {activeSet.percent}% complété
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isCurrent) onStart();
            else onNavigate(activeSet.id);
          }}
          disabled={busy || (isCurrent && !canAfford)}
          className="pv-btn pv-btn-primary h-14 w-full text-base disabled:opacity-50"
        >
          {busy ? (
            <>
              <Loader2 size={19} className="animate-spin" /> Ouverture…
            </>
          ) : isCurrent ? (
            quick ? (
              <>
                <Zap size={19} /> OUVRIR RAPIDEMENT
                <PriceChip price={activeSet.price} />
              </>
            ) : (
              <>
                <Hand size={19} /> MANIPULER LE BOOSTER
                <PriceChip price={activeSet.price} />
              </>
            )
          ) : (
            <>
              <Package size={19} /> CHARGER {activeSet.code}
              <PriceChip price={activeSet.price} />
            </>
          )}
        </button>

        {!canAfford ? (
          <p className="text-center text-xs font-medium text-rose-300">
            Solde insuffisant · {formatCoins(coins)} PokéCoins disponibles.{" "}
            <Link href="/missions" className="underline underline-offset-2">
              Récupérer des récompenses
            </Link>
          </p>
        ) : (
          <p className="text-center text-[11px] text-mist-500">
            {isInfiniteCoins(coins) ? (
              <>
                Solde illimité :{" "}
                <span className="font-semibold text-amber-200">∞ PokéCoins</span>
              </>
            ) : (
              <>
                Solde après ouverture :{" "}
                <span className="font-semibold text-amber-200">
                  {formatCoins(coins - activeSet.price)} PokéCoins
                </span>
              </>
            )}
          </p>
        )}

        {error ? (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-center text-xs text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-0.5">
          <RatesButton
            set={activeSet}
            pity={pity}
            variant="text"
            label="Chances d'obtention"
          />
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <Link
            href={`/boosters/${activeSet.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-mist-300 transition hover:text-white"
          >
            Détails de la série <ChevronRight size={13} />
          </Link>
        </div>

        <div className="mx-auto flex max-w-sm items-center justify-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5">
          <ShieldCheck size={12} className="shrink-0 text-cyan-300" />
          <span className="text-[10px] font-semibold text-mist-400">
            Protection malchance {pity.enabled ? "active" : "désactivée"} ·{" "}
            {pity.hardPity} boosters maximum
          </span>
        </div>
      </div>
    </section>
  );
}

function PriceChip({ price }: { price: number }) {
  return (
    <span
      className={cn(
        "ml-1 inline-flex items-center gap-1 rounded-full bg-vault-950/20 px-2 py-0.5",
        "text-xs font-bold",
      )}
    >
      <Pokecoin size={13} /> {price}
    </span>
  );
}

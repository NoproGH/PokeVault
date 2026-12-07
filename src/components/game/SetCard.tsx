import Link from "next/link";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import type { PityConfig } from "@/lib/types";
import type { SetSummary } from "@/lib/queries";
import { BoosterPack } from "@/components/BoosterPack";
import { RatesButton } from "@/components/game/RatesButton";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { ProgressBar } from "@/components/ui/Progress";
import { GENERATION_SHORT } from "@/lib/ui";

export function SetCard({ set, pity }: { set: SetSummary; pity: PityConfig }) {
  return (
    <article className="pv-glass group relative flex gap-4 overflow-hidden rounded-3xl p-3.5 transition hover:border-white/15 sm:flex-col sm:p-4">
      <div
        className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-25 blur-3xl"
        style={{ background: set.accent }}
      />
      <Link
        href={`/boosters/${set.id}`}
        className="relative w-[104px] shrink-0 sm:mx-auto sm:w-full sm:max-w-[208px]"
      >
        <BoosterPack set={set} />
      </Link>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em]"
            style={{ color: set.accent, background: `${set.accent}16` }}
          >
            <Sparkles size={9} />
            {set.theme}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-mist-500">
            {GENERATION_SHORT[set.generation] ?? `Gen ${set.generation}`}
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-base font-bold leading-tight text-white sm:text-lg">
          <Link href={`/boosters/${set.id}`} className="hover:text-violet-100">
            {set.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-[11px] text-mist-500 sm:text-xs">{set.subtitle}</p>

        <div className="mt-2.5 hidden text-[11px] leading-relaxed text-mist-400 sm:line-clamp-2">
          {set.description}
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between text-[10px] font-semibold text-mist-400">
            <span className="inline-flex items-center gap-1">
              <Layers size={11} />
              {set.owned}/{set.cardTotal} cartes
            </span>
            <span className="tabular-nums">{set.percent} %</span>
          </div>
          <ProgressBar
            value={set.owned}
            max={set.cardTotal}
            height={4}
            className="mt-1.5"
            gradient={`linear-gradient(90deg,${set.accent},${set.accent2})`}
          />

          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href={`/ouvrir/${set.id}`}
              className="pv-btn pv-btn-primary h-9 flex-1 px-3 text-xs sm:flex-none sm:px-4"
            >
              Ouvrir
              <span className="inline-flex items-center gap-1 rounded-full bg-vault-950/20 px-1.5 py-0.5 text-[10px] font-bold">
                <Pokecoin size={11} />
                {set.price}
              </span>
            </Link>
            <Link
              href={`/boosters/${set.id}`}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-mist-300 transition hover:bg-white/10 hover:text-white"
              aria-label={`Détails de ${set.name}`}
            >
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-2 hidden justify-center sm:flex">
            <RatesButton set={set} pity={pity} variant="text" label="Probabilités" />
          </div>
        </div>
      </div>
    </article>
  );
}

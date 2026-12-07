"use client";

import { useState } from "react";
import { BarChart3, Info, Sparkles, ShieldCheck } from "lucide-react";
import type { BoosterSet, PityConfig } from "@/lib/types";
import { RARITY_META } from "@/lib/ui";
import { computeOverallRates, computeSlotRates, formatChance } from "@/lib/game/rates";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/ui";

export function RatesButton({
  set,
  pity,
  className,
  variant = "ghost",
  label = "Chances d'obtention",
}: {
  set: Pick<BoosterSet, "name" | "code" | "slotConfig" | "cardTotal" | "poolSize">;
  pity: PityConfig;
  className?: string;
  variant?: "ghost" | "text";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const overall = computeOverallRates(set.slotConfig);
  const slots = computeSlotRates(set.slotConfig);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          variant === "ghost"
            ? "pv-btn pv-btn-ghost h-10 px-4 text-xs"
            : "inline-flex items-center gap-1.5 text-xs font-semibold text-mist-300 transition hover:text-white",
          className,
        )}
      >
        <BarChart3 size={14} />
        {label}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} size="md" labelledBy="rates-title">
        <div className="p-5 sm:p-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-violet-300/80">
            Transparence des tirages
          </p>
          <h2 id="rates-title" className="mt-1 font-display text-2xl font-bold text-white">
            Probabilités · {set.name}
          </h2>
          <p className="mt-1.5 text-sm text-mist-400">
            {set.cardTotal} cartes · {set.poolSize} Pokémon · tirage calculé côté serveur.
          </p>

          <div className="mt-5 space-y-2.5">
            {overall.map((entry) => {
              const meta = RARITY_META[entry.rarity];
              return (
                <div key={entry.rarity} className="flex items-center gap-3">
                  <span
                    className="w-[110px] shrink-0 text-xs font-semibold sm:w-[140px]"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(1.5, Math.min(100, entry.chance))}%`,
                        background: meta.color,
                        boxShadow: `0 0 12px ${meta.color}88`,
                      }}
                    />
                  </div>
                  <span className="w-[70px] shrink-0 text-right text-xs font-bold tabular-nums text-white">
                    {formatChance(entry.chance)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.025] p-4">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-mist-400">
              <Sparkles size={13} className="text-violet-300" />
              Détail par carte du booster
            </p>
            <div className="mt-3 space-y-2">
              {slots.map((slot) => (
                <div
                  key={slot.slot}
                  className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.05] bg-vault-950/40 px-2.5 py-2"
                >
                  <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.14em] text-mist-500">
                    Carte {slot.slot}
                  </span>
                  {slot.entries.map((entry) => (
                    <span
                      key={entry.rarity}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        color: RARITY_META[entry.rarity].color,
                        background: `${RARITY_META[entry.rarity].color}14`,
                      }}
                    >
                      {RARITY_META[entry.rarity].short}
                      <span className="tabular-nums opacity-80">
                        {formatChance(entry.chance)}
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-mist-500">
              {Object.values(RARITY_META).map((meta) => (
                <span key={meta.short}>
                  <span className="font-bold" style={{ color: meta.color }}>
                    {meta.short}
                  </span>{" "}
                  {meta.label}
                </span>
              ))}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.06] p-4">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-cyan-300" />
            <div>
              <p className="text-xs font-semibold text-cyan-100">
                Protection contre la malchance {pity.enabled ? "activée" : "désactivée"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">
                Après {pity.threshold} boosters sans carte {RARITY_META[pity.minRarity].label} ou
                mieux, vos chances augmentent progressivement. Une carte de ce niveau est garantie
                au plus tard au {pity.hardPity}
                <sup>e</sup> booster. Le compteur se réinitialise dès qu&apos;une carte rare est
                obtenue.
              </p>
            </div>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[10px] text-mist-500">
            <Info size={11} />
            Chaque carte est tirée indépendamment. Les probabilités affichées sont celles d&apos;un
            booster neuf, hors bonus de protection.
          </p>
        </div>
      </Modal>
    </>
  );
}

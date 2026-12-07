"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import { cn } from "@/lib/ui";

/**
 * Barre d'outils de la cérémonie. Elle reste identique d'une étape à l'autre
 * pour que les réglages (animations, son, ouverture rapide) soient toujours
 * accessibles sans interrompre le parcours.
 */
export function OpeningToolbar({
  quick,
  soundOn,
  reducedMotion,
  onToggleQuick,
  onToggleSound,
  onToggleMotion,
}: {
  quick: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  onToggleQuick: () => void;
  onToggleSound: () => void;
  onToggleMotion: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <Link
        href="/boosters"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mist-400 transition hover:text-white"
      >
        <ArrowLeft size={14} /> Boosters
      </Link>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMotion}
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded-full border transition",
            reducedMotion
              ? "border-white/10 bg-white/[0.04] text-mist-400 hover:text-white"
              : "border-fuchsia-300/40 bg-fuchsia-400/15 text-fuchsia-100",
          )}
          aria-pressed={!reducedMotion}
          aria-label={reducedMotion ? "Activer les animations" : "Réduire les animations"}
          title={reducedMotion ? "Activer les animations" : "Réduire les animations"}
        >
          <Sparkles size={14} />
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition",
            soundOn
              ? "border-violet-300/40 bg-violet-400/15 text-violet-100"
              : "border-white/10 bg-white/[0.04] text-mist-400 hover:text-white",
          )}
          aria-pressed={soundOn}
        >
          {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          Son
        </button>
        <button
          type="button"
          onClick={onToggleQuick}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition",
            quick
              ? "border-cyan-300/40 bg-cyan-400/15 text-cyan-100"
              : "border-white/10 bg-white/[0.04] text-mist-400 hover:text-white",
          )}
          aria-pressed={quick}
          title="Ouvrir sans cinématique"
        >
          <Zap size={13} />
          Rapide
        </button>
      </div>
    </div>
  );
}

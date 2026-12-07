"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Rarity } from "@/lib/types";
import { RARITY_META } from "@/lib/ui";

export type Tone = "flip" | "rare" | "legendary" | "open" | "tear" | "collect";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Petite synthèse Web Audio pour la cérémonie. Aucun fichier à charger : les
 * tonalités sont générées à la volée et le contexte est fermé au démontage.
 */
export function useOpeningAudio(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    return () => {
      const ctx = ctxRef.current;
      ctxRef.current = null;
      if (ctx) void ctx.close().catch(() => undefined);
    };
  }, []);

  return useCallback((kind: Tone) => {
    if (!enabledRef.current) return;
    try {
      const Ctx = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!Ctx) return;
      const ctx = ctxRef.current ?? new Ctx();
      ctxRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();

      if (kind === "tear") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const at = ctx.currentTime + 0.01;
        osc.frequency.setValueAtTime(460, at);
        osc.frequency.exponentialRampToValueAtTime(110, at + 0.34);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.05, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.42);
        return;
      }

      const notes =
        kind === "flip"
          ? [620]
          : kind === "open"
            ? [280, 380]
            : kind === "rare"
              ? [523.25, 659.25, 783.99]
              : kind === "collect"
                ? [523.25, 659.25, 783.99, 1046.5]
                : [523.25, 659.25, 783.99, 1046.5, 1318.5];
      const start = ctx.currentTime + 0.01;
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = kind === "flip" ? "triangle" : "sine";
        osc.frequency.value = freq;
        const at = start + index * (kind === "collect" ? 0.12 : 0.1);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(kind === "flip" ? 0.035 : 0.1, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.6);
      });
    } catch {
      /* audio optionnel */
    }
  }, []);
}

export function toneForRarity(rarity: Rarity): Tone {
  const order = RARITY_META[rarity].order;
  return order >= 5 ? "legendary" : order >= 3 ? "rare" : "flip";
}

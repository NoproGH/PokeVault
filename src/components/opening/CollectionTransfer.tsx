"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, FolderDown, Layers, Sparkles } from "lucide-react";
import type { OpeningCard } from "@/lib/types";
import { RARITY_META, getBestCard } from "@/lib/ui";
import { PokemonCard } from "@/components/PokemonCard";

/**
 * Étape finale : les cartes convergent vers la collection puis s'effacent dans
 * une confirmation lumineuse. Un tap n'importe où accélère la séquence et
 * appelle immédiatement le résumé.
 */
export function CollectionTransfer({
  cards,
  onDone,
  reduced,
}: {
  cards: OpeningCard[];
  onDone: () => void;
  reduced: boolean;
}) {
  const [flying, setFlying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  }, []);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimers();
    setFlying(true);
    setConfirmed(true);
    timersRef.current.push(window.setTimeout(onDone, reduced ? 0 : 140));
  }, [clearTimers, onDone, reduced]);

  useEffect(() => {
    const start = window.setTimeout(() => setFlying(true), reduced ? 80 : 720);
    const confirm = window.setTimeout(() => setConfirmed(true), reduced ? 220 : 1620);
    const done = window.setTimeout(() => {
      doneRef.current = true;
      onDone();
    }, reduced ? 360 : 2320);
    timersRef.current = [start, confirm, done];
    return clearTimers;
  }, [onDone, reduced, clearTimers]);

  const best = getBestCard(cards);
  const middle = (cards.length - 1) / 2;
  const spread = Math.min(58, 220 / Math.max(1, cards.length));

  return (
    <section className="pv-open-stage pv-transfer-stage" onPointerDown={finish}>
      <div className="pointer-events-none absolute inset-0 pv-rays opacity-15" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background: best
            ? `radial-gradient(circle, ${RARITY_META[best.rarity].color}45, transparent 68%)`
            : "radial-gradient(circle, rgba(167,139,250,.4), transparent 68%)",
        }}
      />

      <div className="relative z-10 text-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200"
        >
          <Sparkles size={12} /> Découverte validée
        </motion.span>
        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Rangement dans la collection
        </h2>
        <p className="mt-1 text-xs text-mist-400">
          {cards.length} carte{cards.length > 1 ? "s" : ""} rejoignent votre vault.
        </p>
        <p className="pv-transfer-hint">Touchez l&apos;écran pour accélérer</p>
      </div>

      <div className="pv-transfer-arena relative z-10 flex w-full flex-1 items-center justify-center">
        <motion.div
          className="pv-transfer-target"
          animate={
            flying
              ? { scale: [1, 1.16, 1], boxShadow: "0 0 70px -6px rgba(110,231,183,.9)" }
              : { scale: 1 }
          }
          transition={{ duration: reduced ? 0.01 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="pv-transfer-target-ring" aria-hidden />
          <span className="pv-transfer-target-ring pv-transfer-target-ring-delay" aria-hidden />
          <Layers size={26} className="text-emerald-200" />
          <span className="pv-transfer-target-label">Collection</span>
          {confirmed ? (
            <motion.span
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
              className="pv-transfer-check"
            >
              <Check size={18} />
            </motion.span>
          ) : null}
        </motion.div>

        {cards.map((card, index) => {
          const offset = (index - middle) * spread;
          return (
            <motion.div
              key={`${card.id}-${index}`}
              className="pv-transfer-card"
              initial={{
                x: offset,
                y: Math.abs(index - middle) * 4,
                rotate: offset * 0.06,
                scale: 0.82,
              }}
              animate={
                flying
                  ? {
                      x: 0,
                      y: -8,
                      rotate: 0,
                      scale: 0.08,
                      opacity: 0,
                    }
                  : {
                      x: offset,
                      y: Math.abs(index - middle) * 4,
                      rotate: offset * 0.06,
                      scale: 0.82,
                    }
              }
              transition={{
                delay: flying ? index * 0.055 : 0,
                duration: reduced ? 0.01 : flying ? 0.85 : 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <PokemonCard card={card} hideQuantity interactive={false} />
            </motion.div>
          );
        })}

        {confirmed ? (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-100"
          >
            <FolderDown size={13} /> Cartes ajoutées à la collection
          </motion.p>
        ) : null}
      </div>
    </section>
  );
}

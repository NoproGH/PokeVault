"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Hand, MousePointerClick, Sparkles } from "lucide-react";
import type { OpeningCard } from "@/lib/types";
import { RARITY_META, cn } from "@/lib/ui";
import { PokemonCard } from "@/components/PokemonCard";
import { Card3D } from "./Card3D";
import { Card3DInteraction } from "./Card3DInteraction";
import { CardBack } from "./CardBack";
import { RareCardAnimation } from "./RareCardAnimation";

/**
 * Étape 5 : révélation carte par carte. Un geste (toucher / glisser vers le
 * haut) retourne la carte, puis la carte devient manipulable en 3D. Un second
 * geste ou le bouton latéral passe à la suivante. La carte suivante reste
 * toujours en pile derrière, jamais en grille.
 */
export function CardReveal({
  card,
  index,
  total,
  code,
  revealed,
  onReveal,
  onNext,
  isLast,
  reduced,
}: {
  card: OpeningCard;
  index: number;
  total: number;
  code: string;
  revealed: boolean;
  onReveal: () => void;
  onNext: () => void;
  isLast: boolean;
  reduced: boolean;
}) {
  const meta = RARITY_META[card.rarity];
  const cinematic = meta.order >= 4;
  const gestureRef = useRef<{ x: number; y: number } | null>(null);
  const actionRef = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    actionRef.current = false;
    if (!revealed) {
      setReady(false);
      return;
    }
    if (reduced) {
      setReady(true);
      return;
    }
    const timer = window.setTimeout(
      () => setReady(true),
      cinematic ? 1250 : 540,
    );
    return () => window.clearTimeout(timer);
  }, [revealed, reduced, cinematic]);

  function down(event: React.PointerEvent<HTMLDivElement>) {
    gestureRef.current = { x: event.clientX, y: event.clientY };
  }

  function up(event: React.PointerEvent<HTMLDivElement>) {
    const start = gestureRef.current;
    gestureRef.current = null;
    if (!start) return;
    const dy = event.clientY - start.y;
    const dx = event.clientX - start.x;
    if (dy > -44 || Math.abs(dx) > 96) return;
    if (!revealed) {
      if (actionRef.current) return;
      actionRef.current = true;
      onReveal();
    } else if (ready) {
      if (actionRef.current) return;
      actionRef.current = true;
      onNext();
    }
  }

  // À la souris, glisser vers le haut est peu naturel : un simple clic sur la
  // carte révélée passe à la suivante (le geste reste disponible au doigt).
  function handleCardClick() {
    if (!revealed || !ready || actionRef.current) return;
    actionRef.current = true;
    onNext();
  }

  return (
    <div className="pv-reveal-layout" onPointerDown={down} onPointerUp={up}>
      <div className="pv-reveal-main">
        <div className="pv-reveal-counter">
          <div className="pv-reveal-pips">
            {Array.from({ length: total }).map((_, dot) => (
              <span
                key={dot}
                className={cn(
                  "pv-reveal-pip",
                  dot === index
                    ? "is-current"
                    : dot < index
                      ? "is-done"
                      : "",
                )}
              />
            ))}
          </div>
          <span className="pv-reveal-count">
            Carte {index + 1} / {total}
          </span>
        </div>

        <div className="pv-reveal-fx-anchor">
          <RareCardAnimation
            key={`${card.id}-${index}-fx`}
            rarity={card.rarity}
            active={revealed}
            reduced={reduced}
          />

          <motion.div
            className={cn("pv-reveal-stack", revealed && ready && "is-ready")}
            onClick={handleCardClick}
            initial={{ opacity: 0, y: reduced ? 0 : 18, scale: reduced ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduced ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="pv-reveal-back pv-reveal-back-a" aria-hidden />
            <span className="pv-reveal-back pv-reveal-back-b" aria-hidden />

            <motion.div
              className={cn("pv-reveal-card", `pv-reveal-order-${meta.order}`)}
              animate={
                revealed && cinematic && !reduced
                  ? { scale: [1, 1.055, 1.015] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className="pv-reveal-glow"
                style={{ background: meta.color }}
                aria-hidden
              />
              <div className="aspect-[5/7] w-full">
                <Card3D
                  flipped={revealed}
                  reduced={reduced}
                  duration={cinematic ? 1.05 : 0.68}
                  back={<CardBack code={code} />}
                  front={
                    <Card3DInteraction
                      rarity={card.rarity}
                      disabled={reduced || !revealed}
                    >
                      <PokemonCard
                        card={card}
                        quantity={card.ownedAfter}
                        isNew={card.isNew}
                        interactive={false}
                        eager
                      />
                    </Card3DInteraction>
                  }
                />
              </div>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => {
                    if (actionRef.current) return;
                    actionRef.current = true;
                    onReveal();
                  }}
                  className="pv-reveal-trigger"
                  aria-label={`Révéler la carte ${index + 1}`}
                >
                  <span className="pv-reveal-trigger-hint">
                    <MousePointerClick size={15} className="pv-only-mouse" />
                    <Hand size={15} className="pv-only-touch" />
                    <span className="pv-only-mouse">Cliquez pour révéler</span>
                    <span className="pv-only-touch">Touchez pour révéler</span>
                  </span>
                </button>
              ) : null}
            </motion.div>
          </motion.div>
        </div>

        <p className="pv-reveal-swipe-hint">
          {revealed ? (
            ready ? (
              <>
                <span className="pv-only-mouse">
                  Cliquez sur la carte pour continuer
                </span>
                <span className="pv-only-touch">
                  Touchez la carte ou glissez vers le haut
                </span>
              </>
            ) : (
              "Carte révélée…"
            )
          ) : (
            <>
              <span className="pv-only-mouse">
                Cliquez sur la carte pour la révéler
              </span>
              <span className="pv-only-touch">
                Touchez la carte ou glissez vers le haut
              </span>
            </>
          )}
        </p>
      </div>

      <aside className="pv-reveal-side">
        <AnimatePresence mode="wait">
          {revealed ? (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: reduced ? 0 : 0.14 }}
              className="pv-reveal-side-info"
            >
              <p className="pv-reveal-kicker">Découverte</p>
              <p className="pv-reveal-status">
                {card.isNew ? (
                  <>
                    <Sparkles size={12} /> Nouvelle entrée dans votre collection
                  </>
                ) : (
                  <>×{card.ownedAfter} en collection</>
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  if (!ready || actionRef.current) return;
                  actionRef.current = true;
                  onNext();
                }}
                disabled={!ready}
                className={cn(
                  "pv-btn h-11 w-full text-sm",
                  isLast ? "pv-btn-primary" : "pv-btn-ghost",
                )}
              >
                {isLast ? (
                  <>
                    <Check size={16} /> Valider mes cartes
                  </>
                ) : (
                  <>
                    Carte suivante <ArrowRight size={16} />
                  </>
                )}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pv-reveal-side-hint"
            >
              <span className="pv-reveal-side-orb">
                <Sparkles size={18} />
              </span>
              <p className="font-display text-sm font-bold text-white">
                Une carte vous attend
              </p>
              <p className="mt-1 text-xs leading-relaxed text-mist-400">
                Révélez-la pour découvrir son Pokémon, sa rareté et son état dans
                votre collection.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
  );
}

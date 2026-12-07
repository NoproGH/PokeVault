"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { Repeat2 } from "lucide-react";
import type { CardView } from "@/lib/types";
import { RARITY_META, cn } from "@/lib/ui";
import { PokemonCard } from "@/components/PokemonCard";
import { Card3D } from "@/components/opening/Card3D";
import { CardBack } from "@/components/opening/CardBack";

/**
 * Visionneuse d'une carte de la collection : grande taille, parallaxe douce au
 * survol et retournement vers le dos officiel. Le clic sur la carte (ou le
 * bouton sous celle-ci) bascule entre le recto et le verso.
 */
export function CardViewer({ card }: { card: CardView }) {
  const [flipped, setFlipped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const rarity = RARITY_META[card.rarity];
  // Les cartes rares s'inclinent un peu plus : l'effet est indexé sur la rareté.
  const maxTilt = 7 + rarity.order * 1.15;

  // La préférence de mouvement est un réglage maison (classe sur <html>) et non
  // le drapeau système : on la lit après montage pour couper inclinaison et flip.
  useEffect(() => {
    setReduced(
      document.documentElement.classList.contains("pv-reduce-motion"),
    );
  }, []);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse" || !tiltRef.current) return;
    const rect = tiltRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    const style = tiltRef.current.style;
    style.setProperty("--rx", `${(-py * maxTilt).toFixed(2)}deg`);
    style.setProperty("--ry", `${(px * maxTilt).toFixed(2)}deg`);
    style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(2)}%`);
    style.setProperty("--my", `${((py + 0.5) * 100).toFixed(2)}%`);
    tiltRef.current.classList.add("is-active");
  }

  function resetTilt() {
    if (!tiltRef.current) return;
    const style = tiltRef.current.style;
    style.setProperty("--rx", "0deg");
    style.setProperty("--ry", "0deg");
    style.setProperty("--mx", "50%");
    style.setProperty("--my", "50%");
    tiltRef.current.classList.remove("is-active");
  }

  return (
    <div className="pv-viewer">
      <div
        ref={tiltRef}
        className={cn("pv-viewer-tilt", `pv-viewer-order-${rarity.order}`)}
        style={{ "--rarity-color": rarity.color } as CSSProperties}
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
      >
        <span
          className="pv-viewer-aura"
          style={{ background: rarity.color }}
          aria-hidden
        />
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          className="pv-viewer-card"
          aria-label={
            flipped
              ? `Voir le recto de ${card.pokemon.nameFr}`
              : `Voir le dos de la carte ${card.pokemon.nameFr}`
          }
          aria-pressed={flipped}
        >
          <Card3D
            // `Card3D.flipped` affiche le recto : on l'inverse pour que l'état
            // local signifie bien « le dos est visible ».
            flipped={!flipped}
            duration={0.7}
            reduced={reduced}
            back={<CardBack code={card.setCode} />}
            front={
              <PokemonCard
                card={card}
                quantity={card.quantity}
                interactive
                eager
                hideQuantity
              />
            }
          />
        </button>
        <span className="pv-viewer-sheen" aria-hidden />
        <span className="pv-viewer-glare" aria-hidden />
      </div>

      <div className="pv-viewer-controls">
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          className="pv-btn pv-btn-ghost h-9 w-full justify-center px-4 text-xs"
          aria-pressed={flipped}
        >
          <Repeat2 size={14} />
          {flipped ? "Voir le recto" : "Voir le dos"}
        </button>
        <p className="pv-viewer-hint">
          <span className="hidden sm:inline">Survolez pour incliner · Cliquez pour retourner</span>
          <span className="sm:hidden">Touchez la carte pour voir le dos</span>
        </p>
      </div>
    </div>
  );
}

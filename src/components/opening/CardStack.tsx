"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Sparkles } from "lucide-react";
import type { SetSummary } from "@/lib/queries";
import type { Orientation } from "./openingMachine";
import { Booster3D } from "./Booster3D";
import { CardBack } from "./CardBack";

/**
 * Étape 4 : extraction. Les cartes sortent de la bouche du booster, face
 * cachée, et se posent en pile 3D légèrement décalée. On ne montre jamais une
 * grille à ce stade : la découverte se fait ensuite, une carte à la fois.
 */
export function CardStack({
  set,
  orientation,
  count,
  onDone,
  reduced,
}: {
  set: SetSummary;
  orientation: Orientation;
  count: number;
  onDone: () => void;
  reduced: boolean;
}) {
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const timer = window.setTimeout(finish, reduced ? 120 : 1750);
    return () => window.clearTimeout(timer);
  }, [finish, reduced]);

  const middle = (count - 1) / 2;

  return (
    <div className="pv-extract" onPointerDown={finish}>
      <motion.div
        className="pv-extract-pack"
        initial={{ opacity: 0, y: -18, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduced ? 0.01 : 0.5 }}
      >
        <Booster3D
          set={set}
          orientation={orientation}
          open
          glow={false}
          reduced={reduced}
        />
        <span className="pv-extract-mouth-glow" aria-hidden />
      </motion.div>

      <div className="pv-extract-stack" style={{ perspective: "1100px" }}>
        {Array.from({ length: count }).map((_, index) => {
          const position = index - middle;
          return (
            <motion.div
              key={index}
              className="pv-extract-card"
              initial={
                reduced
                  ? { opacity: 0, y: -60, scale: 0.9 }
                  : { opacity: 0, y: -110, scale: 0.74, rotateX: -30, rotate: position * 3 }
              }
              animate={{
                opacity: 1,
                y: position * 2.6,
                x: position * 2.2,
                rotate: position * 1.7,
                rotateX: 0,
                scale: 1,
              }}
              transition={
                reduced
                  ? { duration: 0.01 }
                  : {
                      delay: 0.06 + index * 0.09,
                      type: "spring",
                      stiffness: 150,
                      damping: 18,
                      mass: 0.9,
                    }
              }
              style={{ zIndex: index }}
            >
              <CardBack />
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 0.5 }}
        className="pv-extract-caption"
      >
        <Sparkles size={13} className="text-violet-300" />
        <span>
          {count} cartes extraites · face cachée
        </span>
      </motion.div>
      <p className="pv-extract-hint">Touchez l&apos;écran pour accélérer</p>

      <button
        type="button"
        onClick={finish}
        className="pv-btn pv-btn-ghost h-10 px-5 text-xs"
      >
        <ArrowDown size={14} /> Passer à la révélation
      </button>
    </div>
  );
}

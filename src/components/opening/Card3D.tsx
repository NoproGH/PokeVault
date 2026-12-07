"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/ui";

/**
 * Retournement 3D réutilisable : le parent fournit le recto et le verso,
 * l'animation reste identique partout (révélation, résumé, futures vues).
 */
export function Card3D({
  flipped,
  front,
  back,
  className,
  duration = 0.8,
  reduced = false,
}: {
  flipped: boolean;
  front: ReactNode;
  back: ReactNode;
  className?: string;
  duration?: number;
  reduced?: boolean;
}) {
  return (
    <div className={cn("pv-flip-scene relative h-full w-full", className)}>
      <motion.div
        className="pv-preserve-3d relative size-full"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          reduced ? { duration: 0.01 } : { duration, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <div className="pv-backface absolute inset-0">{back}</div>
        <div className="pv-backface absolute inset-0 [transform:rotateY(180deg)]">
          {front}
        </div>
      </motion.div>
    </div>
  );
}

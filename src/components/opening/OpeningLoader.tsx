"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import type { SetSummary } from "@/lib/queries";
import type { Orientation } from "./openingMachine";
import { Booster3D } from "./Booster3D";

/**
 * Écran d'attente pendant que le serveur scelle le tirage. Le booster reste au
 * centre et une fine barre progressive donne un repère de durée, plutôt qu'un
 * simple spinner.
 */
export function OpeningLoader({
  set,
  orientation,
  reduced,
}: {
  set: SetSummary;
  orientation: Orientation;
  reduced: boolean;
}) {
  return (
    <section className="pv-open-stage pv-opening-loader">
      <div className="pointer-events-none absolute inset-0 pv-rays opacity-20" />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="pv-opening-burst" aria-hidden />
        <Booster3D set={set} orientation={orientation} open reduced={reduced} />

        <div className="pv-opening-progress" aria-hidden>
          <span className="pv-opening-progress-bar" />
        </div>

        <p className="mt-6 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-violet-200">
          <Loader2 size={14} className="animate-spin" /> Le booster s&apos;ouvre…
        </p>
        <p className="mt-1 text-[11px] text-mist-500">
          Le tirage est enregistré, préparez vos cartes.
        </p>
      </motion.div>
    </section>
  );
}

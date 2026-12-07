"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Hand, RotateCcw, Scissors, Sparkles } from "lucide-react";
import type { SetSummary } from "@/lib/queries";
import { cn } from "@/lib/ui";
import type { Orientation } from "./openingMachine";
import { Booster3D } from "./Booster3D";

const REST_TILT = { x: -3, z: -1 };

/**
 * Étape 2 : le booster devient un objet physique. Un glissement horizontal le
 * fait tourner librement ; au relâchement il se cale sur la face la plus proche,
 * qui devient le côté d'ouverture. Le corps reste à l'échelle de l'écran pour
 * que les commandes restent toujours visibles.
 */
export function BoosterManipulation({
  set,
  orientation,
  onOrientation,
  onContinue,
  reduced,
}: {
  set: SetSummary;
  orientation: Orientation;
  onOrientation: (orientation: Orientation) => void;
  onContinue: () => void;
  reduced: boolean;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{
    x: number;
    y: number;
    id: number;
    spin: number;
    tiltX: number;
    tiltZ: number;
  } | null>(null);
  const [spin, setSpin] = useState(() => (orientation === "back" ? 180 : 0));
  const spinRef = useRef(spin);
  const [tilt, setTilt] = useState(REST_TILT);
  const [dragging, setDragging] = useState(false);

  function updateSpin(value: number) {
    spinRef.current = value;
    setSpin(value);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    startRef.current = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      spin,
      tiltX: tilt.x,
      tiltZ: tilt.z,
    };
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture non disponible */
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = startRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // Rotation continue : un geste franc peut faire plus d'un tour.
    updateSpin(start.spin + dx * 0.7);
    setTilt({
      x: Math.max(-12, Math.min(12, start.tiltX - dy * 0.1)),
      z: Math.max(-5, Math.min(5, start.tiltZ + dx * 0.02)),
    });
  }

  function release() {
    if (!startRef.current) {
      setDragging(false);
      return;
    }
    startRef.current = null;
    setDragging(false);
    // Cale la rotation sur la face la plus proche (0° ou 180°).
    const snapped = Math.round(spinRef.current / 180) * 180;
    const normalized = ((snapped % 360) + 360) % 360;
    updateSpin(normalized);
    setTilt(REST_TILT);
    onOrientation(normalized === 180 ? "back" : "front");
  }

  function choose(value: Orientation) {
    startRef.current = null;
    setDragging(false);
    setTilt(REST_TILT);
    updateSpin(value === "back" ? 180 : 0);
    onOrientation(value);
  }

  return (
    <section className="pv-open-stage pv-manip-stage">
      <div className="pointer-events-none absolute inset-0 pv-rays opacity-10" />
      <header className="relative z-10 text-center">
        <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-200/80">
          <Hand size={11} /> Le booster est entre vos mains
        </p>
        <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-white sm:text-3xl">
          Manipulez l&apos;enveloppe
        </h2>
        <p className="mx-auto mt-1 hidden max-w-sm text-xs leading-relaxed text-mist-400 sm:block">
          Faites-la pivoter, choisissez le côté d&apos;ouverture. Le contenu reste
          identique : seul l&apos;ordre de révélation change.
        </p>
      </header>

      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        <div
          ref={sceneRef}
          className={cn("pv-manip-scene", dragging && "is-dragging")}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          style={{ touchAction: "none" }}
        >
          <span className="pv-manip-ring pv-manip-ring-a" aria-hidden />
          <span className="pv-manip-ring pv-manip-ring-b" aria-hidden />
          <Booster3D
            set={set}
            spin={spin}
            tilt={{
              x: reduced ? -2 : tilt.x,
              y: 0,
              z: reduced ? 0 : tilt.z,
            }}
            dragging={dragging}
            reduced={reduced}
          />
          <span className="pv-manip-hint">
            <RotateCcw size={13} /> Glissez pour retourner
          </span>
        </div>
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-2.5">
        <div className="pv-orient-switch" role="group" aria-label="Côté d'ouverture">
          <button
            type="button"
            onClick={() => choose("front")}
            className={cn("pv-orient-btn", orientation === "front" && "is-active")}
            aria-pressed={orientation === "front"}
          >
            <Sparkles size={14} /> Face avant
          </button>
          <button
            type="button"
            onClick={() => choose("back")}
            className={cn("pv-orient-btn", orientation === "back" && "is-active")}
            aria-pressed={orientation === "back"}
          >
            <RotateCcw size={14} /> Dos du booster
          </button>
        </div>

        <p className="text-center text-[11px] font-medium text-mist-500">
          {orientation === "front"
            ? "Ouverture par le dessus, révélation dans l'ordre du tirage."
            : "Ouverture par le dessus, révélation dans l'ordre inverse du tirage."}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="pv-btn pv-btn-primary h-12 w-full px-6 text-base"
        >
          <Scissors size={18} /> DÉCHIRER L&apos;ENVELOPPE
        </button>
      </div>
    </section>
  );
}

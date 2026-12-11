"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Scissors } from "lucide-react";
import type { SetSummary } from "@/lib/queries";
import { cn } from "@/lib/ui";
import { haptic, HAPTIC, stopHaptic } from "@/lib/haptics";
import type { Orientation } from "./openingMachine";
import { Booster3D } from "./Booster3D";

const MAX_CUT = 190;
const THRESHOLD = 0.65;
/** Cadence du retour haptique pendant la découpe (ms entre deux impulsions). */
const RUMBLE_INTERVAL = 45;

/**
 * Étape 3 : découpe horizontale du haut de l'enveloppe, de gauche à droite.
 * Le corps du booster reste parfaitement tenu pendant que la bande supérieure
 * se soulève puis se détache. Sous le seuil, un ressort remet la languette.
 */
export function BoosterTearInteraction({
  set,
  orientation,
  onComplete,
  onPull,
  reduced,
}: {
  set: SetSummary;
  orientation: Orientation;
  onComplete: () => void;
  onPull: () => void;
  reduced: boolean;
}) {
  const startRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const progressRef = useRef(0);
  const tornRef = useRef(false);
  const pulledRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const rumbleRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [settling, setSettling] = useState(false);
  const [torn, setTorn] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      stopHaptic();
    };
  }, []);

  function updateProgress(value: number) {
    const clamped = Math.max(0, Math.min(1, value));
    progressRef.current = clamped;
    setProgress(clamped);
  }

  function schedule(callback: () => void, delay: number) {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(callback, delay);
  }

  function complete() {
    if (tornRef.current) return;
    tornRef.current = true;
    startRef.current = null;
    setDragging(false);
    setSettling(false);
    setTorn(true);
    updateProgress(1);
    // Confirmation immédiate, dans le geste : la vibration suivante (ouverture
    // des cartes) arrive bien plus tard.
    haptic(HAPTIC.reveal);
    schedule(onComplete, reduced ? 0 : 620);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (tornRef.current) return;
    if ((event.target as HTMLElement).closest("button")) return;
    startRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    setDragging(true);
    setSettling(false);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture non disponible */
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = startRef.current;
    if (!start || start.id !== event.pointerId || tornRef.current) return;
    const dx = event.clientX - start.x;
    updateProgress(dx / MAX_CUT);
    if (progressRef.current > 0.12 && !pulledRef.current) {
      pulledRef.current = true;
      onPull();
    }
    // Retour haptique continu : une impulsion courte réémise tant que le doigt
    // progresse, ce qui donne une vibration qui dure tout le glissement sans
    // dépendre d'un motif long qu'il faudrait interrompre à la fin.
    const now = performance.now();
    if (progressRef.current > 0 && now - rumbleRef.current >= RUMBLE_INTERVAL) {
      rumbleRef.current = now;
      haptic(HAPTIC.tear);
    }
  }

  function release() {
    if (tornRef.current) return;
    if (!startRef.current) return;
    startRef.current = null;
    setDragging(false);
    rumbleRef.current = 0;
    if (progressRef.current >= THRESHOLD) {
      complete();
      return;
    }
    stopHaptic();
    setSettling(true);
    updateProgress(0);
    schedule(() => setSettling(false), 460);
  }

  return (
    <section className="pv-open-stage pv-tear2-stage">
      <div className="pointer-events-none absolute inset-0 pv-rays opacity-12" />
      <header className="relative z-10 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-200/80">
          Dernière étape avant la découverte
        </p>
        <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-white sm:text-3xl">
          Coupez l&apos;enveloppe
        </h2>
        <p className="mx-auto mt-1 hidden max-w-xs text-xs leading-relaxed text-mist-400 sm:block">
          Glissez de gauche à droite sur la bande supérieure : le corps reste
          immobile, le haut se détache.
        </p>
      </header>

      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        <div
          className={cn(
            "pv-tear2-wrap",
            dragging && "is-dragging",
            settling && "is-settling",
            torn && "is-torn",
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          role="button"
          tabIndex={0}
          aria-label="Glissez de gauche à droite pour couper le booster"
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              complete();
            }
          }}
          style={{ "--p": progress } as React.CSSProperties}
        >
          <Booster3D
            set={set}
            orientation={orientation}
            tilt={{ x: 0, y: 0, z: 0 }}
            dragging={dragging}
            reduced={reduced}
            open={torn}
            overlay={<TearOverlay set={set} torn={torn} />}
          />

          {!torn ? (
            <span className="pv-tear2-handle" aria-hidden>
              <Scissors size={15} />
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative z-10 flex w-full max-w-xs flex-col items-center gap-2.5">
        {!torn ? (
          <>
            <div className="pv-tear2-progress" aria-hidden>
              <span style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-400">
              {progress >= THRESHOLD
                ? "Relâchez pour ouvrir"
                : progress > 0
                  ? "Continuez la découpe…"
                  : "Glissez de gauche à droite"}
            </p>
            <button
              type="button"
              onClick={complete}
              className="pv-btn pv-btn-ghost h-9 px-4 text-[11px]"
            >
              <Scissors size={13} /> Couper sans geste
            </button>
          </>
        ) : (
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-200">
            L&apos;enveloppe s&apos;ouvre…
          </p>
        )}
      </div>
    </section>
  );
}

function TearOverlay({ set, torn }: { set: SetSummary; torn: boolean }) {
  return (
    <div
      className={cn("pv-tear2-overlay", torn && "is-open")}
      style={
        {
          "--accent-a": set.accent ?? "#8b5cf6",
          "--accent-b": set.accent2 ?? "#22d3ee",
        } as React.CSSProperties
      }
      aria-hidden
    >
      <div className="pv-tear2-inner">
        <span className="pv-tear2-inner-glow" />
        <span className="pv-tear2-inner-card pv-tear2-inner-card-a" />
        <span className="pv-tear2-inner-card pv-tear2-inner-card-b" />
      </div>

      <div className="pv-tear2-strip">
        <span className="pv-tear2-strip-brand">POKÉVAULT</span>
        <span className="pv-tear2-strip-code">{set.code}</span>
      </div>

      <div className="pv-tear2-crack" />
      <div className="pv-tear2-light" />
    </div>
  );
}

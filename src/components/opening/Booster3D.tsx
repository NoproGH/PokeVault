"use client";

import type { CSSProperties, ReactNode } from "react";
import { BoosterPack } from "@/components/BoosterPack";
import type { SetSummary } from "@/lib/queries";
import { cn } from "@/lib/ui";
import type { Orientation } from "./openingMachine";

/**
 * Booster physique en 3D : deux faces réelles, une épaisseur, une ombre portée
 * et un halo réactif. L'orientation est purement visuelle ; elle ne change que
 * l'ordre de révélation des cartes.
 */
export function Booster3D({
  set,
  orientation = "front",
  spin,
  tilt,
  sceneStyle,
  overlay,
  open = false,
  dragging = false,
  glow = true,
  reduced = false,
  className,
}: {
  set: SetSummary;
  orientation?: Orientation;
  /** Rotation Y explicite en degrés : remplace le basculement avant/dos. */
  spin?: number;
  tilt?: { x: number; y: number; z: number };
  sceneStyle?: CSSProperties;
  overlay?: ReactNode;
  open?: boolean;
  dragging?: boolean;
  glow?: boolean;
  reduced?: boolean;
  className?: string;
}) {
  const tiltX = tilt?.x ?? 0;
  const tiltY = tilt?.y ?? 0;
  const tiltZ = tilt?.z ?? 0;
  const flip = spin ?? (orientation === "back" ? 180 : 0);

  return (
    <div
      className={cn("pv-pack3d-scene", dragging && "is-dragging", open && "is-open", className)}
      style={sceneStyle}
    >
      {glow ? (
        <div
          className="pv-pack3d-aura"
          style={{
            background: `radial-gradient(circle, ${set.accent}66 0%, ${set.accent2}2e 45%, transparent 72%)`,
          }}
          aria-hidden
        />
      ) : null}

      <div
        className="pv-pack3d-inner"
        style={
          {
            "--flip": flip,
            "--tilt-x": tiltX,
            "--tilt-y": tiltY,
            "--tilt-z": tiltZ,
            "--float": reduced ? 0 : 1,
          } as CSSProperties
        }
      >
        <div className="pv-pack3d-face pv-pack3d-face-front">
          <BoosterPack set={set} interactive={false} eager />
          {overlay}
        </div>

        <div className="pv-pack3d-face pv-pack3d-face-back">
          <PackBack set={set} />
          {overlay}
        </div>

        <span className="pv-pack3d-edge pv-pack3d-edge-left" aria-hidden />
        <span className="pv-pack3d-edge pv-pack3d-edge-right" aria-hidden />
      </div>

      <div className="pv-pack3d-shadow" aria-hidden />
    </div>
  );
}

function PackBack({ set }: { set: SetSummary }) {
  return (
    <div
      className="pv-pack-back-face"
      style={
        {
          "--accent-a": set.accent ?? "#8b5cf6",
          "--accent-b": set.accent2 ?? "#22d3ee",
        } as CSSProperties
      }
    >
      <div className="pv-pack-back-foil" aria-hidden />
      <div className="pv-pack-back-emblem">
        <span className="pv-pack-back-ball" aria-hidden />
        <span className="pv-pack-back-word">POKÉVAULT</span>
        <span className="pv-pack-back-sub">CARTES À COLLECTIONNER</span>
        <span className="pv-pack-back-code">SÉRIE {set.code}</span>
      </div>
      <div className="pv-pack-back-crimp" aria-hidden />
    </div>
  );
}

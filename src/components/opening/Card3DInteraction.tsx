"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { Rarity } from "@/lib/types";
import { RARITY_META, cn } from "@/lib/ui";

/**
 * Carte révélée manipulable : inclinaison qui suit le pointeur, reflets
 * holographiques réellement mobiles (variables CSS --mx/--my) et retour
 * ressort. L'intensité est indexée sur la rareté.
 */
export function Card3DInteraction({
  children,
  rarity,
  disabled = false,
  className,
}: {
  children: ReactNode;
  rarity: Rarity;
  disabled?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const order = RARITY_META[rarity].order;
  const maxTilt = disabled ? 0 : 6 + order * 1.3;
  const holoBoost = 1 + order * 0.34;

  function reset() {
    setActive(false);
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
    ref.current.style.setProperty("--mx", "50%");
    ref.current.style.setProperty("--my", "50%");
  }

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    const mx = Math.max(0, Math.min(100, (px + 0.5) * 100));
    const my = Math.max(0, Math.min(100, (py + 0.5) * 100));
    setActive(true);
    ref.current.style.setProperty("--rx", `${(-py * maxTilt).toFixed(2)}deg`);
    ref.current.style.setProperty("--ry", `${(px * maxTilt).toFixed(2)}deg`);
    ref.current.style.setProperty("--mx", `${mx.toFixed(2)}%`);
    ref.current.style.setProperty("--my", `${my.toFixed(2)}%`);
  }

  return (
    <div
      ref={ref}
      className={cn("pv-card3d", active && "is-active", className)}
      onPointerDown={(event) => {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* capture non disponible */
        }
        onMove(event);
      }}
      onPointerMove={onMove}
      onPointerUp={reset}
      onPointerCancel={reset}
      onPointerLeave={() => {
        if (active) reset();
      }}
      style={
        {
          "--holo-boost": holoBoost,
          "--tilt-max": `${maxTilt}deg`,
          touchAction: disabled ? "pan-y" : "none",
        } as CSSProperties
      }
    >
      <div className="pv-card3d-tilt">{children}</div>
      <span className="pv-card3d-sheen" aria-hidden />
      <span className="pv-card3d-spec" aria-hidden />
      <span className="pv-card3d-spark" aria-hidden />
    </div>
  );
}

"use client";

import type { Rarity } from "@/lib/types";
import { RARITY_META, cn } from "@/lib/ui";

type Spec = {
  particles: number;
  rings: number;
  rays: boolean;
  flash: number;
  wash: boolean;
  secret: boolean;
  duration: number;
};

/**
 * Mise en scène indexée sur la rareté :
 * 1 halo léger · 2 flash + holo · 3 anneaux · 4 transition + zoom ·
 * 5 illustration rare · 6 illustration spéciale (vitrine) · 7 secrète.
 */
function specFor(order: number): Spec | null {
  if (order <= 0) return null;
  if (order === 1)
    return {
      particles: 10,
      rings: 0,
      rays: false,
      flash: 0.36,
      wash: false,
      secret: false,
      duration: 1.35,
    };
  if (order === 2)
    return {
      particles: 18,
      rings: 1,
      rays: false,
      flash: 0.58,
      wash: false,
      secret: false,
      duration: 1.7,
    };
  if (order === 3)
    return {
      particles: 26,
      rings: 2,
      rays: false,
      flash: 0.68,
      wash: false,
      secret: false,
      duration: 2.1,
    };
  if (order === 4)
    return {
      particles: 34,
      rings: 3,
      rays: true,
      flash: 0.8,
      wash: true,
      secret: false,
      duration: 2.5,
    };
  if (order === 5)
    return {
      particles: 42,
      rings: 3,
      rays: true,
      flash: 0.88,
      wash: true,
      secret: false,
      duration: 2.9,
    };
  if (order === 6)
    return {
      particles: 54,
      rings: 4,
      rays: true,
      flash: 0.96,
      wash: true,
      secret: false,
      duration: 3.4,
    };
  return {
    particles: 70,
    rings: 5,
    rays: true,
    flash: 1.1,
    wash: true,
    secret: true,
    duration: 4.2,
  };
}

const TIER_CLASS = [
  "",
  "pv-rare-tier-1",
  "pv-rare-tier-2",
  "pv-rare-tier-3",
  "pv-rare-tier-4",
  "pv-rare-tier-5",
  "pv-rare-tier-6",
  "pv-rare-tier-7",
];

export function RareCardAnimation({
  rarity,
  active,
  reduced = false,
}: {
  rarity: Rarity;
  active: boolean;
  reduced?: boolean;
}) {
  const meta = RARITY_META[rarity];
  const spec = specFor(meta.order);

  // Distribution déterministe (angle d'or + sinus) : mêmes particules à chaque
  // rendu, donc pas de saut visuel ni d'avertissement d'hydratation.
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const particles = spec
    ? Array.from({ length: spec.particles }, (_, index) => {
        const angle = index * goldenAngle;
        const progress = (index + 1) / (spec.particles + 1);
        const distance = 110 + progress * (spec.secret ? 380 : 280);
        const jitter = Math.sin(index * 12.9898 + meta.order * 4.1414) * 0.5 + 0.5;
        return {
          id: index,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance - 40,
          size: 2.5 + jitter * (spec.secret ? 8 : 6),
          delay: (index % 7) * 0.05,
          color: index % 5 === 0 ? "#ffffff" : meta.color,
        };
      })
    : [];

  if (!spec || !active || reduced) return null;

  return (
    <div
      className={cn("pv-fx pv-rare", TIER_CLASS[meta.order])}
      style={
        {
          "--fx-color": meta.color,
          "--fx-duration": `${spec.duration}s`,
        } as React.CSSProperties
      }
      aria-hidden
    >
      <div className="pv-fx-flash" style={{ animationDuration: `${spec.flash}s` }} />
      {spec.wash ? <div className="pv-fx-wash" /> : null}
      {spec.rays ? <div className="pv-fx-rays" /> : null}
      {spec.secret ? <div className="pv-rare-gold-rays" /> : null}

      {Array.from({ length: spec.rings }).map((_, index) => (
        <span
          key={`ring-${index}`}
          className="pv-fx-ring"
          style={{ animationDelay: `${index * 0.14}s` }}
        />
      ))}

      {particles.map((particle) => (
        <span
          key={particle.id}
          className="pv-fx-particle"
          style={
            {
              "--dx": `${particle.dx}px`,
              "--dy": `${particle.dy}px`,
              "--size": `${particle.size}px`,
              "--delay": `${particle.delay}s`,
              "--color": particle.color,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

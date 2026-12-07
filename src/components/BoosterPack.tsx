"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import type { BoosterSet, Pokemon } from "@/lib/types";
import { Artwork } from "./ui/Artwork";
import { cn } from "@/lib/ui";

export type PackSet = BoosterSet & { featured?: Pokemon | null };

export function BoosterPack({
  set,
  interactive = true,
  className,
  eager = false,
  onClick,
}: {
  set: PackSet;
  interactive?: boolean;
  className?: string;
  eager?: boolean;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const accentA = set.accent ?? "#8b5cf6";
  const accentB = set.accent2 ?? "#22d3ee";

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-6px)`;
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <div
      ref={ref}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "pv-pack",
        interactive && "pv-pack-interactive",
        onClick && "cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aurora-cyan/70",
        className,
      )}
      style={
        {
          "--accent-a": accentA,
          "--accent-b": accentB,
        } as CSSProperties
      }
    >
      <div className="pv-pack-art">
        <Artwork
          src={set.featured?.artworkUrl}
          name={set.featured?.nameFr ?? set.name}
          alt={set.featured ? `${set.name} — ${set.featured.nameFr}` : set.name}
          eager={eager}
        />
      </div>

      <div className="pv-pack-top">
        <div className="pv-pack-brand">
          <span className="pv-pack-wordmark">POKÉVAULT</span>
          <span className="pv-pack-brand-sub">CARTES À COLLECTIONNER</span>
        </div>
        <span className="pv-pack-code">{set.code}</span>
      </div>
      <div className="pv-pack-crimp" />

      <div className="pv-pack-bottom">
        <span className="pv-pack-name">{set.name}</span>
        <span className="pv-pack-sub">{set.subtitle}</span>
        <span className="pv-pack-seal">{set.cardCount} CARTES · SÉRIE {set.code}</span>
      </div>

      <div className="pv-pack-shine" aria-hidden />
    </div>
  );
}

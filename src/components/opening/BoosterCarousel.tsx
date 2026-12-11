"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { SetSummary } from "@/lib/queries";
import { cn } from "@/lib/ui";
import { BoosterPack } from "@/components/BoosterPack";

/**
 * Carrousel de boosters physiques. On peut le faire glisser au doigt comme à la
 * souris, utiliser les flèches ou le clavier. Le booster actif est agrandi et
 * éclairé ; les voisins restent visibles pour donner de la profondeur.
 */
export function BoosterCarousel({
  sets,
  index,
  onChange,
  reduced = false,
}: {
  sets: SetSummary[];
  index: number;
  onChange: (index: number) => void;
  reduced?: boolean;
}) {
  const startRef = useRef<{ x: number; index: number } | null>(null);
  const movedRef = useRef(false);
  const dragRef = useRef(0);
  const resetTapRef = useRef<number | null>(null);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);

  const max = sets.length - 1;

  useEffect(() => {
    return () => {
      if (resetTapRef.current) window.clearTimeout(resetTapRef.current);
    };
  }, []);

  function goTo(next: number) {
    onChange(Math.max(0, Math.min(max, next)));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest(".pv-carousel-arrow")) return;
    startRef.current = { x: event.clientX, index };
    movedRef.current = false;
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = startRef.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 6 && !movedRef.current) {
      movedRef.current = true;
      // On ne capture qu'une fois le geste engagé : un simple clic sur un
      // booster conserve ainsi sa cible d'origine.
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* capture non disponible */
      }
    }
    dragRef.current = dx;
    setDrag(dx);
  }

  function endDrag() {
    const start = startRef.current;
    if (!start) return;
    const dx = dragRef.current;
    startRef.current = null;
    dragRef.current = 0;
    setDragging(false);
    setDrag(0);
    if (!movedRef.current) return;
    if (dx < -54) goTo(index + 1);
    else if (dx > 54) goTo(index - 1);
    // Le clic synthétique du geste est ignoré ; on réarme ensuite les taps.
    if (resetTapRef.current) window.clearTimeout(resetTapRef.current);
    resetTapRef.current = window.setTimeout(() => {
      movedRef.current = false;
    }, 0);
  }

  return (
    <div
      className={cn("pv-carousel", dragging && "is-dragging")}
      role="listbox"
      aria-label="Choisir un booster"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(index + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(index - 1);
        }
      }}
      style={{ touchAction: "pan-y" }}
    >
      <div className="pv-carousel-fade">
        <div className="pv-carousel-track">
          {sets.map((item, i) => {
            const offset = i - index;
            const distance = Math.abs(offset);
            const active = i === index;
            const scale = active ? 1 : Math.max(0.62, 0.8 - distance * 0.06);
            const opacity = active ? 1 : Math.max(0.3, 0.64 - distance * 0.11);
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                aria-label={`${item.name}${active ? " (sélectionné)" : ""}`}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  if (movedRef.current) {
                    movedRef.current = false;
                    return;
                  }
                  if (!active) goTo(i);
                }}
                className={cn("pv-carousel-item", active && "is-active")}
                style={{
                  transform: `translate(-50%, -50%) translateX(calc(${offset} * var(--step) + ${drag}px)) scale(${scale})`,
                  opacity,
                  zIndex: 20 - distance,
                  pointerEvents: distance > 2 ? "none" : "auto",
                }}
              >
                <span
                  className="pv-carousel-glow"
                  style={{ background: item.accent ?? "#8b5cf6" }}
                  aria-hidden
                />
                <span className={cn("pv-carousel-pack", active && !reduced && "pv-float")}>
                  <BoosterPack set={item} interactive={false} eager={active} />
                </span>
                <span className="pv-carousel-meta">
                  <span className="pv-carousel-name">{item.name}</span>
                  <span className="pv-carousel-sub">
                    {item.code} · {item.percent}% complété
                  </span>
                </span>
                {active ? (
                  <span className="pv-carousel-badge">
                    <Sparkles size={10} /> Sélectionné
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pv-carousel-controls">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index <= 0}
          className="pv-carousel-arrow"
          aria-label="Booster précédent"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="pv-carousel-dots" aria-hidden>
          {sets.map((item, i) => (
            <span key={item.id} className={cn("pv-carousel-dot", i === index && "is-active")} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index >= max}
          className="pv-carousel-arrow"
          aria-label="Booster suivant"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

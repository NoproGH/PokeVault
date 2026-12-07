"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { Artwork } from "./ui/Artwork";
import type { CardView } from "@/lib/types";
import { RARITY_META, VARIANT_META, cardNumberLabel, cn, dexNumber, shinyArtworkUrl, typeColor } from "@/lib/ui";

export function PokemonCard({
  card,
  quantity,
  isNew,
  locked = false,
  interactive = true,
  onClick,
  className,
  eager = false,
  hideQuantity = false,
}: {
  card: CardView;
  quantity?: number;
  isNew?: boolean;
  locked?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
  eager?: boolean;
  hideQuantity?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const type = card.pokemon.types[0]?.slug;
  const rarity = RARITY_META[card.rarity];
  const order = rarity.order;
  // À partir des doubles rares, l'illustration occupe toute la carte : plus la
  // carte est rare, plus le cadre s'efface au profit de l'œuvre et des effets.
  const fullart =
    card.artworkStyle === "fullart" ||
    card.artworkStyle === "gold" ||
    order >= 3;
  const premium = order >= 4;
  // Les cartes brillantes utilisent le vrai sprite shiny officiel ; le repli
  // reste l'illustration normale si PokeAPI n'a pas de variante shiny.
  const shiny = card.variant === "brillante" || card.artworkStyle === "shiny";
  const artworkSrc = shiny ? shinyArtworkUrl(card.pokemon.pokedexNumber) : card.pokemon.artworkUrl;
  const qty = quantity ?? card.quantity ?? 0;

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    ref.current.style.setProperty("--mx", `${x}%`);
    ref.current.style.setProperty("--my", `${y}%`);
  }

  const style = {
    "--type-a": typeColor(type),
    "--holo-opacity":
      card.rarity === "secrete"
        ? "0.42"
        : card.rarity === "illustration_speciale"
          ? "0.36"
          : card.rarity === "illustration_rare"
            ? "0.32"
            : card.rarity === "ultra_rare"
              ? "0.3"
              : card.rarity === "double_rare"
                ? "0.22"
                : card.rarity === "rare"
                  ? "0.16"
                  : card.rarity === "uncommon"
                    ? "0.1"
                    : "0.05",
  } as CSSProperties;

  return (
    <div className={cn("pv-card-shell", className)}>
      <div
        ref={ref}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={locked ? "Carte non découverte" : `${card.pokemon.nameFr} — ${rarity.label}`}
        onMouseMove={handleMove}
        onClick={onClick}
        onKeyDown={(event) => {
          if (onClick && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onClick();
          }
        }}
        className={cn(
          "pv-card",
          `rarity-${card.rarity}`,
          shiny && !locked && "pv-card-shiny",
          fullart && !locked && "pv-card-fullart",
          premium && !locked && "pv-card-premium",
          order >= 6 && !locked && "pv-card-mythic",
          interactive && onClick && "pv-card-interactive",
          locked && "pv-card-locked",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aurora-cyan/70",
        )}
        style={style}
      >
        <div className="pv-card-body">
        {premium && !locked ? <span className="pv-card-foil" aria-hidden /> : null}
        {order >= 6 && !locked ? <span className="pv-card-stars" aria-hidden /> : null}
        <div className="pv-card-header relative z-[5]">
          <span className="pv-card-name">{locked ? "???" : card.pokemon.nameFr}</span>
          <span className="pv-card-dex">{dexNumber(card.pokemon.pokedexNumber)}</span>
        </div>

        <div className="pv-card-art">
          {locked ? (
            <div className="pv-silhouette">
              <Artwork
                src={card.pokemon.artworkUrl}
                name={card.pokemon.nameFr}
                alt=""
                className="pv-silhouette-img"
              />
            </div>
          ) : (
            <Artwork
              src={artworkSrc}
              fallbackSrc={shiny ? card.pokemon.artworkUrl : undefined}
              name={card.pokemon.nameFr}
              className="relative z-[1]"
              eager={eager}
            />
          )}
          <div className="pv-holo" aria-hidden />
          <div className="pv-glare" aria-hidden />
          {!locked && card.variant !== "standard" ? (
            <span className="pv-card-badge pv-badge-variant">
              {VARIANT_META[card.variant].short}
            </span>
          ) : null}
        </div>

        <div className="pv-card-footer relative z-[5]">
          <div className="pv-card-types">
            {(locked ? [] : card.pokemon.types).map((t) => (
              <span
                key={t.slug}
                className="pv-type-pill"
                style={{ "--type-a": typeColor(t.slug) } as CSSProperties}
              >
                {t.name}
              </span>
            ))}
            {locked ? <span className="pv-card-rarity">Non découverte</span> : null}
          </div>
          {!locked ? (
            <div className="pv-card-meta">
              <span className="pv-card-rarity" style={{ color: rarity.color }}>
                {rarity.label}
              </span>
              <span>
                {card.setCode ? `${card.setCode} · ` : ""}
                {cardNumberLabel(card)}
              </span>
            </div>
          ) : (
            <div className="pv-card-meta">
              <span className="pv-card-rarity" style={{ color: rarity.color }}>
                {rarity.label}
              </span>
              <span>{card.setCode ?? ""}</span>
            </div>
          )}
        </div>
        </div>

        {isNew ? <span className="pv-card-badge pv-badge-new">NOUVEAU</span> : null}
        {!hideQuantity && qty > 1 ? (
          <span className="pv-card-badge pv-badge-qty">×{qty}</span>
        ) : null}
      </div>
    </div>
  );
}

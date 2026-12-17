"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { Artwork } from "./ui/Artwork";
import { CardScene } from "./card/CardScene";
import { TypeOrb } from "./card/TypeOrb";
import type { CardView } from "@/lib/types";
import { buildCardScene, cardHp, stageLabel } from "@/lib/cardArt";
import {
  RARITY_META,
  VARIANT_META,
  cardNumberLabel,
  cn,
  dexNumber,
  shinyArtworkUrl,
  typeColor,
} from "@/lib/ui";

const HOLO_OPACITY: Record<string, string> = {
  common: "0.05",
  uncommon: "0.1",
  rare: "0.14",
  double_rare: "0.2",
  ultra_rare: "0.28",
  illustration_rare: "0.3",
  illustration_speciale: "0.34",
  secrete: "0.4",
};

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
  const primaryType = card.pokemon.types[0]?.slug;
  const rarity = RARITY_META[card.rarity];
  const order = rarity.order;
  // À partir de « Rare », la carte devient une illustration plein cadre :
  // scène peinte derrière le Pokémon, premier plan devant, habillage intégré.
  const fullart = order >= 2;
  const premium = order >= 4;
  const mythic = order >= 6;
  const sparkle = order >= 5;
  // Les cartes brillantes utilisent le vrai sprite shiny officiel ; le repli
  // reste l'illustration normale si PokeAPI n'a pas de variante shiny.
  const shiny = card.variant === "brillante" || card.artworkStyle === "shiny";
  const artworkSrc = shiny
    ? shinyArtworkUrl(card.pokemon.pokedexNumber)
    : card.pokemon.artworkUrl;
  const qty = quantity ?? card.quantity ?? 0;
  const scene = fullart && !locked ? buildCardScene(card) : null;
  const orbType = scene?.kind ?? primaryType;

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    ref.current.style.setProperty("--mx", `${x}%`);
    ref.current.style.setProperty("--my", `${y}%`);
  }

  const style = {
    "--type-a": typeColor(primaryType),
    "--rarity-color": rarity.color,
    "--holo-opacity": HOLO_OPACITY[card.rarity] ?? "0.14",
    ...(scene
      ? {
          "--poke-x": `${scene.poke.x}%`,
          "--poke-y": `${scene.poke.y}%`,
          "--poke-w": `${scene.poke.width}%`,
          "--poke-scale": scene.poke.scale,
          "--poke-rot": `${scene.poke.rotate}deg`,
          "--scene-glow": scene.palette.glow,
          "--scene-deep": scene.palette.dark,
        }
      : {}),
  } as CSSProperties;

  const rarityLabel = (
    <span className="pv-card-rarity" style={{ color: rarity.color }}>
      {rarity.label}
    </span>
  );

  return (
    <div className={cn("pv-card-shell", className)}>
      <div
        ref={ref}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={
          locked
            ? "Carte non découverte"
            : `${card.pokemon.nameFr} — ${rarity.label}`
        }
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
          mythic && !locked && "pv-card-mythic",
          interactive && onClick && "pv-card-interactive",
          locked && "pv-card-locked",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aurora-cyan/70",
        )}
        style={style}
      >
        <div className="pv-card-body">
          {locked ? (
            <>
              <div className="pv-card-header">
                <div className="pv-card-title">
                  <span className="pv-card-name">???</span>
                </div>
                <div className="pv-card-vitals">
                  <span className="pv-card-dex">
                    {dexNumber(card.pokemon.pokedexNumber)}
                  </span>
                </div>
              </div>
              <div className="pv-card-art">
                <div className="pv-silhouette">
                  <Artwork
                    src={card.pokemon.artworkUrl}
                    name={card.pokemon.nameFr}
                    alt=""
                    className="pv-silhouette-img"
                  />
                </div>
                <div className="pv-holo" aria-hidden />
                <div className="pv-glare" aria-hidden />
              </div>
              <div className="pv-card-footer">
                <div className="pv-card-tags">
                  <div className="pv-card-types">
                    <span className="pv-card-rarity">Non découverte</span>
                  </div>
                </div>
                <div className="pv-card-meta">
                  {rarityLabel}
                  <span>{card.setCode ?? ""}</span>
                </div>
              </div>
            </>
          ) : fullart && scene ? (
            <>
              <div className="pv-card-scene pv-card-scene-back">
                <CardScene spec={scene} layer="back" />
              </div>

              <div className="pv-card-creature">
                <span className="pv-card-creature-shadow" aria-hidden />
                <Artwork
                  src={artworkSrc}
                  fallbackSrc={shiny ? card.pokemon.artworkUrl : undefined}
                  name={card.pokemon.nameFr}
                  className="pv-card-creature-img"
                  eager={eager}
                />
              </div>

              <div className="pv-card-scene pv-card-scene-front">
                <CardScene spec={scene} layer="front" />
              </div>

              <span className="pv-card-shade" aria-hidden />
              {premium ? <span className="pv-card-foil" aria-hidden /> : null}
              {sparkle ? <span className="pv-card-stars" aria-hidden /> : null}
              <div className="pv-holo" aria-hidden />
              <div className="pv-glare" aria-hidden />

              <div className="pv-card-header">
                <div className="pv-card-title">
                  <span className="pv-card-name">
                    {card.pokemon.nameFr}
                  </span>
                  <span className="pv-card-stage">{stageLabel(card)}</span>
                </div>
                <div className="pv-card-vitals">
                  <span className="pv-card-hp">
                    <span className="pv-card-hp-label">PV</span>
                    <span className="pv-card-hp-value">{cardHp(card)}</span>
                  </span>
                  <TypeOrb slug={orbType} className="pv-card-orb" />
                </div>
              </div>

              {card.pokemon.description ? (
                <p className="pv-card-flavor">{card.pokemon.description}</p>
              ) : null}

              <div className="pv-card-footer">
                <div className="pv-card-tags">
                  <div className="pv-card-types">
                    {card.pokemon.types.map((t) => (
                      <span
                        key={t.slug}
                        className="pv-type-pill"
                        style={
                          { "--type-a": typeColor(t.slug) } as CSSProperties
                        }
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                  {card.variant !== "standard" ? (
                    <span className="pv-card-badge pv-badge-variant">
                      {VARIANT_META[card.variant].short}
                    </span>
                  ) : null}
                </div>
                <div className="pv-card-meta">
                  {rarityLabel}
                  <span className="pv-card-number">
                    {card.setCode ? `${card.setCode} · ` : ""}
                    {cardNumberLabel(card)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="pv-card-header">
                <div className="pv-card-title">
                  <span className="pv-card-name">
                    {card.pokemon.nameFr}
                  </span>
                </div>
                <div className="pv-card-vitals">
                  <span className="pv-card-dex">
                    {dexNumber(card.pokemon.pokedexNumber)}
                  </span>
                </div>
              </div>

              <div className="pv-card-art">
                <span className="pv-card-art-frame" aria-hidden />
                <Artwork
                  src={artworkSrc}
                  fallbackSrc={shiny ? card.pokemon.artworkUrl : undefined}
                  name={card.pokemon.nameFr}
                  className="pv-card-art-img"
                  eager={eager}
                />
                <div className="pv-holo" aria-hidden />
                <div className="pv-glare" aria-hidden />
              </div>

              <div className="pv-card-footer">
                <div className="pv-card-tags">
                  <div className="pv-card-types">
                    {card.pokemon.types.map((t) => (
                      <span
                        key={t.slug}
                        className="pv-type-pill"
                        style={
                          { "--type-a": typeColor(t.slug) } as CSSProperties
                        }
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                  {card.variant !== "standard" ? (
                    <span className="pv-card-badge pv-badge-variant">
                      {VARIANT_META[card.variant].short}
                    </span>
                  ) : null}
                </div>
                <div className="pv-card-meta">
                  {rarityLabel}
                  <span className="pv-card-number">
                    {card.setCode ? `${card.setCode} · ` : ""}
                    {cardNumberLabel(card)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {isNew ? <span className="pv-card-badge pv-badge-new">NOUVEAU</span> : null}
        {!hideQuantity && qty > 1 ? (
          <span className="pv-card-badge pv-badge-qty">×{qty}</span>
        ) : null}
      </div>
    </div>
  );
}

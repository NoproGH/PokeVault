import type { CSSProperties } from "react";
import {
  Bug,
  Cog,
  Diamond,
  Dna,
  Droplets,
  Eye,
  Flame,
  Ghost,
  Heart,
  Leaf,
  Moon,
  Mountain,
  Skull,
  Snowflake,
  Star,
  Swords,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn, typeColor } from "@/lib/ui";

const TYPE_ICONS: Record<string, LucideIcon> = {
  normal: Star,
  fire: Flame,
  water: Droplets,
  electric: Zap,
  grass: Leaf,
  ice: Snowflake,
  fighting: Swords,
  poison: Skull,
  ground: Mountain,
  flying: Wind,
  psychic: Eye,
  bug: Bug,
  rock: Diamond,
  ghost: Ghost,
  dragon: Dna,
  dark: Moon,
  steel: Cog,
  fairy: Heart,
};

/**
 * Orbe d'énergie typée, à la manière des symboles d'énergie des cartes TCG.
 * La couleur vient du type ; l'icône reste lisible sur toutes les teintes.
 */
export function TypeOrb({
  slug,
  className,
}: {
  slug?: string | null;
  className?: string;
}) {
  const Icon = TYPE_ICONS[slug ?? ""] ?? Star;
  return (
    <span
      className={cn("pv-type-orb", className)}
      style={{ "--orb-color": typeColor(slug) } as CSSProperties}
      aria-hidden
    >
      <Icon strokeWidth={2.6} aria-hidden />
    </span>
  );
}

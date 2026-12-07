import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Package,
  Ruler,
  Sparkles,
  Weight,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import {
  getPokemonById,
  getPokemonCards,
  getPokemonNameMap,
} from "@/lib/queries";
import { Artwork } from "@/components/ui/Artwork";
import { PokemonCard } from "@/components/PokemonCard";
import { SectionHeader } from "@/components/ui/Section";
import {
  GENERATION_LABEL,
  RARITY_META,
  dexNumber,
  formatNumber,
  statLabel,
  typeColor,
} from "@/lib/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));
  return { title: pokemon ? pokemon.nameFr : "Pokémon" };
}

export default async function PokemonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const pokemon = getPokemonById(Number(id));
  if (!pokemon) notFound();

  const cards = getPokemonCards(pokemon.id, user.id);
  const nameMap = getPokemonNameMap();
  const owned = cards.filter((card) => (card.quantity ?? 0) > 0);
  const discovered = owned.length > 0;
  const chain = pokemon.evolutionChain.length ? pokemon.evolutionChain : [pokemon.id];
  const best = owned.sort((a, b) => RARITY_META[b.rarity].order - RARITY_META[a.rarity].order)[0];
  const mainType = typeColor(pokemon.types[0]?.slug);
  const stats = Object.entries(pokemon.stats);

  return (
    <div className="space-y-8 pb-6">
      <Link
        href="/pokedex"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mist-400 transition hover:text-white"
      >
        <ArrowLeft size={14} /> Pokédex
      </Link>

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 pv-glass">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background: `radial-gradient(100% 90% at 75% 0%, ${mainType}33, transparent 60%), radial-gradient(70% 70% at 5% 100%, ${mainType}18, transparent 65%)`,
          }}
        />
        <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,360px)_1fr] lg:p-10">
          <div className="relative flex items-center justify-center">
            <div
              className="absolute size-64 rounded-full opacity-30 blur-3xl sm:size-80"
              style={{ background: mainType }}
            />
            <div className="relative aspect-square w-full max-w-[320px]">
              <Artwork
                src={pokemon.artworkUrl}
                name={pokemon.nameFr}
                eager
                className={
                  discovered
                    ? "size-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,.6)]"
                    : "size-full object-contain opacity-25 brightness-0"
                }
              />
            </div>
            <span className="absolute left-0 top-0 rounded-full border border-white/10 bg-vault-950/70 px-2.5 py-1 text-[10px] font-bold tabular-nums text-mist-300 backdrop-blur">
              {dexNumber(pokemon.pokedexNumber)}
            </span>
            {pokemon.isLegendary ? (
              <span className="absolute right-0 top-0 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-200 backdrop-blur">
                Légendaire
              </span>
            ) : null}
            {pokemon.isMythical ? (
              <span className="absolute right-0 top-0 rounded-full border border-fuchsia-300/40 bg-fuchsia-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-fuchsia-200 backdrop-blur">
                Fabuleux
              </span>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
              {GENERATION_LABEL[pokemon.generation] ?? `Génération ${pokemon.generation}`}
            </p>
            <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {discovered ? pokemon.nameFr : "???"}
            </h1>
            <p className="mt-1 text-sm font-medium text-mist-400">
              {pokemon.nameEn} · {pokemon.genus}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {pokemon.types.map((type) => (
                <span
                  key={type.slug}
                  className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em]"
                  style={{
                    color: typeColor(type.slug),
                    background: `${typeColor(type.slug)}18`,
                    border: `1px solid ${typeColor(type.slug)}35`,
                  }}
                >
                  {type.name}
                </span>
              ))}
              {discovered ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-200">
                  <BookOpen size={11} /> Découvert
                </span>
              ) : (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-mist-400">
                  Non découvert
                </span>
              )}
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist-300/85">
              {discovered
                ? pokemon.description || "Aucune description disponible."
                : "Ouvrez des boosters pour révéler ce Pokémon et compléter votre Pokédex."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { icon: Ruler, label: "Taille", value: `${(pokemon.height / 10).toFixed(1)} m` },
                { icon: Weight, label: "Poids", value: `${(pokemon.weight / 10).toFixed(1)} kg` },
                {
                  icon: Sparkles,
                  label: "Cartes",
                  value: `${owned.length}/${cards.length}`,
                },
                {
                  icon: Package,
                  label: "Exemplaires",
                  value: formatNumber(owned.reduce((sum, c) => sum + (c.quantity ?? 0), 0)),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
                >
                  <item.icon size={13} className="text-mist-500" />
                  <p className="mt-1 truncate font-display text-sm font-bold text-white">
                    {item.value}
                  </p>
                  <p className="text-[10px] text-mist-500">{item.label}</p>
                </div>
              ))}
            </div>

            {stats.length > 0 ? (
              <div className="mt-5 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
                {stats.map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2.5">
                    <span className="w-20 shrink-0 text-[10px] font-semibold uppercase tracking-[0.06em] text-mist-400">
                      {statLabel(key)}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (Number(value) / 255) * 100)}%`,
                          background: `linear-gradient(90deg, ${mainType}, ${mainType}88)`,
                        }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-[10px] font-bold tabular-nums text-white">
                      {formatNumber(Number(value))}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="pv-glass rounded-3xl p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
          Chaîne d&apos;évolution
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {chain.map((evolutionId, index) => (
            <span key={evolutionId} className="flex items-center gap-2">
              {index > 0 ? <ArrowRight size={14} className="text-mist-600" /> : null}
              <Link
                href={`/pokedex/${evolutionId}`}
                className={
                  evolutionId === pokemon.id
                    ? "rounded-full border border-violet-300/40 bg-violet-400/15 px-3 py-1.5 text-xs font-bold text-violet-100"
                    : "rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-mist-300 transition hover:border-white/20 hover:text-white"
                }
              >
                {nameMap[evolutionId] ?? `N°${evolutionId}`}
              </Link>
            </span>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow={`${cards.length} carte${cards.length > 1 ? "s" : ""} dans les séries`}
          title="Cartes de ce Pokémon"
          description="Chaque série propose sa propre illustration et sa propre rareté."
          action={{ href: `/collection?q=${encodeURIComponent(pokemon.nameFr)}`, label: "Voir dans la collection" }}
        />
        {cards.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {cards.map((card) => {
              const qty = card.quantity ?? 0;
              return (
                <Link
                  key={card.id}
                  href={`/collection?card=${encodeURIComponent(card.id)}`}
                  className="group"
                >
                  <PokemonCard
                    card={card}
                    quantity={qty}
                    locked={qty === 0}
                    interactive
                  />
                  <div className="mt-1.5 flex items-center justify-between px-0.5">
                    <span
                      className="truncate text-[10px] font-bold uppercase tracking-[0.1em]"
                      style={{ color: RARITY_META[card.rarity].color }}
                    >
                      {RARITY_META[card.rarity].label}
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold text-mist-500">
                      {card.setCode}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="pv-glass rounded-3xl px-6 py-10 text-center">
            <p className="font-display text-base font-bold text-white">
              Aucune carte éditée pour ce Pokémon
            </p>
            <p className="mt-1 text-sm text-mist-400">
              Ce Pokémon n&apos;apparaît pas encore dans les séries disponibles.
            </p>
          </div>
        )}
      </section>

      {best ? (
        <section className="pv-glass rounded-3xl p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
            Votre meilleure version
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="w-[84px] shrink-0">
              <PokemonCard card={best} quantity={best.quantity} hideQuantity interactive={false} />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">
                {RARITY_META[best.rarity].label}
              </p>
              <p className="text-xs text-mist-400">
                {best.setName ?? best.setCode} · {best.setCode}
              </p>
              <Link
                href={`/collection?card=${encodeURIComponent(best.id)}`}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet-200 transition hover:text-white"
              >
                Voir la carte <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getSet, getSetCards, getSetPool, getSets } from "@/lib/queries";
import { getPityConfig } from "@/lib/game/stats";
import { BoosterPack } from "@/components/BoosterPack";
import { PokemonCard } from "@/components/PokemonCard";
import { RatesButton } from "@/components/game/RatesButton";
import { Artwork } from "@/components/ui/Artwork";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { ProgressBar, ProgressRing } from "@/components/ui/Progress";
import { SectionHeader } from "@/components/ui/Section";
import { GENERATION_SHORT, RARITY_META, typeColor } from "@/lib/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const set = getSet(id);
  return { title: set ? set.name : "Booster" };
}

export default async function BoosterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const set = getSet(id, user.id);
  if (!set) notFound();

  const cards = getSetCards(set.id, user.id);
  const pool = getSetPool(set.id);
  const pity = getPityConfig();
  const allSets = getSets(user.id).filter((s) => s.id !== set.id);
  const ownedCards = cards.filter((card) => (card.quantity ?? 0) > 0);
  const canAfford = user.pokecoins >= set.price;

  return (
    <div className="space-y-9 pb-6">
      <Link
        href="/boosters"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mist-400 transition hover:text-white"
      >
        <ArrowLeft size={14} /> Tous les boosters
      </Link>

      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 pv-glass">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background: `radial-gradient(110% 100% at 78% 0%, ${set.accent}33, transparent 55%), radial-gradient(80% 80% at 10% 100%, ${set.accent2}22, transparent 60%)`,
          }}
        />
        <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[340px_1fr] lg:p-10">
          <div className="relative flex items-center justify-center">
            <div
              className="absolute size-64 rounded-full opacity-40 blur-3xl sm:size-80"
              style={{ background: set.accent }}
            />
            <div className="pv-float relative w-[200px] sm:w-[248px]">
              <BoosterPack set={set} eager />
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: set.accent, background: `${set.accent}16` }}
              >
                <Sparkles size={11} /> {set.theme}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
                {GENERATION_SHORT[set.generation] ?? `Génération ${set.generation}`} · Série {set.code}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {set.name}
            </h1>
            <p className="mt-1.5 font-display text-sm font-medium text-mist-300">{set.subtitle}</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist-400">
              {set.description}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:max-w-md">
              {[
                { label: "Cartes", value: set.cardTotal ?? 0, icon: Layers },
                { label: "Pokémon", value: set.poolSize ?? 0, icon: Star },
                { label: "Par booster", value: set.cardCount, icon: Package },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
                >
                  <item.icon size={13} className="text-mist-500" />
                  <p className="mt-1 font-display text-lg font-bold tabular-nums text-white">
                    {item.value}
                  </p>
                  <p className="text-[10px] text-mist-500">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={`/ouvrir/${set.id}`}
                className="pv-btn pv-btn-primary h-12 px-6 text-sm"
              >
                <Package size={17} />
                Ouvrir un booster
                <span className="inline-flex items-center gap-1 rounded-full bg-vault-950/20 px-2 py-0.5 text-xs font-bold">
                  <Pokecoin size={13} />
                  {set.price}
                </span>
              </Link>
              <RatesButton set={set} pity={pity} />
            </div>
            {!canAfford ? (
              <p className="mt-2 text-[11px] font-medium text-rose-300">
                Il vous manque {set.price - user.pokecoins} PokéCoins. Récupérez vos récompenses
                quotidiennes ou vos missions.
              </p>
            ) : null}

            <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-vault-950/40 p-3.5 sm:max-w-md">
              <ProgressRing value={set.percent} size={58} stroke={5}>
                <span className="text-[11px] font-bold text-white">{set.percent}%</span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white">
                  {ownedCards.length}/{set.cardTotal} cartes découvertes
                </p>
                <ProgressBar
                  value={ownedCards.length}
                  max={set.cardTotal ?? 1}
                  height={4}
                  className="mt-1.5"
                  gradient={`linear-gradient(90deg,${set.accent},${set.accent2})`}
                />
                <p className="mt-1.5 text-[10px] text-mist-500">
                  {set.owned} cartes différentes possédées
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow={`${set.code} · ${cards.length} cartes`}
          title="Le catalogue de la série"
          description="Chaque carte existe en version standard ou premium. Les cartes verrouillées restent à découvrir."
          action={{ href: `/collection?set=${set.id}`, label: "Voir dans la collection" }}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {cards.map((card) => (
            <Link
              key={card.id}
              href={`/collection?set=${set.id}&card=${encodeURIComponent(card.id)}`}
              className="group relative"
            >
              <PokemonCard
                card={card}
                quantity={card.quantity}
                locked={(card.quantity ?? 0) === 0}
                interactive
              />
              {card.rarity === "secrete" && (card.quantity ?? 0) > 0 ? (
                <span className="absolute -right-1 -top-1 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-bold text-amber-950">
                  CHASE
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Pool de la série"
          title="Les Pokémon de ce booster"
          description="Chaque Pokémon possède un poids de tirage. Les légendes sont plus rares."
        />
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
          {pool.map((pokemon) => (
            <Link
              key={pokemon.id}
              href={`/pokedex/${pokemon.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.025] p-2.5 text-center transition hover:border-white/15 hover:bg-white/[0.05]"
            >
              <div
                className="absolute inset-x-0 top-0 h-16 opacity-30 blur-2xl transition group-hover:opacity-50"
                style={{ background: typeColor(pokemon.types[0]?.slug) }}
              />
              <div className="relative mx-auto aspect-square w-full">
                <Artwork
                  src={pokemon.artworkUrl}
                  name={pokemon.nameFr}
                  className="size-full object-contain transition duration-300 group-hover:scale-105"
                />
              </div>
              <p className="relative truncate text-[11px] font-semibold text-white">
                {pokemon.nameFr}
              </p>
              <p className="relative mt-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-mist-500">
                {RARITY_META[pokemon.rarity].label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="pv-glass rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-cyan-300" />
            <div>
              <p className="font-display text-sm font-bold text-white">
                Protection contre la malchance
              </p>
              <p className="text-[11px] text-mist-400">
                Compteur actuel : {user.pityCounter}/{pity.hardPity} boosters
              </p>
            </div>
          </div>
          <RatesButton set={set} pity={pity} />
        </div>
        <ProgressBar
          value={user.pityCounter}
          max={pity.hardPity}
          height={6}
          className="mt-3"
          gradient="linear-gradient(90deg,#67e8f9,#a78bfa,#f472b6)"
        />
        <p className="mt-2 text-[11px] text-mist-500">
          Une carte {RARITY_META[pity.minRarity].label} ou mieux est garantie au plus tard au{" "}
          {pity.hardPity}
          <sup>e</sup> booster sans rareté majeure.
        </p>
      </section>

      {allSets.length > 0 ? (
        <section>
          <SectionHeader
            eyebrow="Continuer la collection"
            title="Autres séries"
            action={{ href: "/boosters", label: "Tout voir" }}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {allSets.slice(0, 4).map((other) => (
              <Link key={other.id} href={`/boosters/${other.id}`} className="group">
                <BoosterPack set={other} />
                <div className="mt-2 flex items-center justify-between">
                  <p className="truncate font-display text-xs font-bold text-white">{other.name}</p>
                  <ArrowRight size={13} className="shrink-0 text-mist-500" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

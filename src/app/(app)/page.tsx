import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Layers,
  Package,
  Sparkles,
  Star,
  Target,
  TrendingUp,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getSets, getSetCards, getRecentCards, getUserCards, getUniverse } from "@/lib/queries";
import { getCollectionStats } from "@/lib/game/stats";
import { getDailyStatus } from "@/lib/game/economy";
import { getMissions, syncMissions } from "@/lib/game/missions";
import { RARITY_META, cn, dexNumber } from "@/lib/ui";
import { BoosterPack } from "@/components/BoosterPack";
import { PokemonCard } from "@/components/PokemonCard";
import { DailyRewardCard } from "@/components/game/DailyRewardCard";
import { MissionCard } from "@/components/game/MissionCard";
import { SectionHeader, StatTile } from "@/components/ui/Section";
import { CountUp } from "@/components/ui/CountUp";
import { ProgressRing, ProgressBar } from "@/components/ui/Progress";
import { Pokecoin } from "@/components/ui/Pokecoin";

export const metadata: Metadata = { title: "Accueil" };

export default async function HomePage() {
  const user = await requireUser();
  syncMissions(user.id);

  const sets = getSets(user.id);
  const stats = getCollectionStats(user.id);
  const recent = getRecentCards(user.id, 10);
  const allCards = getUserCards(user.id);
  const missions = getMissions(user.id).filter((m) => m.frequency === "daily").slice(0, 3);
  const daily = getDailyStatus(user.id);
  const universe = getUniverse();

  const dayIndex = Math.floor(Date.now() / 86_400_000) % Math.max(1, sets.length);
  const featured = sets[dayIndex] ?? sets[0];
  const featuredCards = featured ? getSetCards(featured.id, user.id) : [];
  const signature =
    featuredCards.find((card) => card.rarity === "secrete") ??
    featuredCards.find((card) => card.rarity === "illustration_speciale") ??
    featuredCards[0];
  const favorite = allCards[0] ?? null;

  const rareCards = allCards
    .filter((card) => RARITY_META[card.rarity].order >= 3)
    .sort((a, b) => (b.firstObtainedAt ?? "").localeCompare(a.firstObtainedAt ?? ""))
    .slice(0, 4);

  const completion = universe.cards > 0 ? (stats.distinctCards / universe.cards) * 100 : 0;
  const generations = [
    { id: 1, label: "Kanto", color: "#f87171" },
    { id: 2, label: "Johto", color: "#fbbf24" },
    { id: 3, label: "Hoenn", color: "#34d399" },
    { id: 4, label: "Sinnoh", color: "#60a5fa" },
  ];
  const genTotals = [151, 100, 135, 107];

  return (
    <div className="space-y-10 pb-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-violet-300/70">
            Votre vault
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Bon retour, <span className="pv-gradient-text">{user.username}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/missions"
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-mist-200 transition hover:border-white/20 hover:text-white sm:flex"
          >
            <Target size={14} className="text-violet-300" />
            Missions du jour
          </Link>
          <Link
            href="/collection"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-mist-200 transition hover:border-white/20 hover:text-white"
          >
            <BookOpen size={14} className="text-cyan-300" />
            Ma collection
          </Link>
        </div>
      </div>

      {/* Hero */}
      {featured ? (
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 pv-glass">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background: `radial-gradient(120% 100% at 82% 10%, ${featured.accent}33, transparent 55%), radial-gradient(90% 80% at 8% 100%, ${featured.accent2}22, transparent 60%)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.08fr_.92fr] lg:p-11">
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{
                    borderColor: `${featured.accent}55`,
                    color: featured.accent,
                    background: `${featured.accent}14`,
                  }}
                >
                  <Sparkles size={11} />
                  Série à la une
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
                  {featured.code} · {featured.theme}
                </span>
              </div>

              <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                {featured.name}
              </h2>
              <p className="mt-2 font-display text-sm font-medium text-mist-300">
                {featured.subtitle}
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-mist-400">
                {featured.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={`/ouvrir/${featured.id}`}
                  className="pv-btn pv-btn-primary h-12 px-6 text-sm"
                >
                  <Package size={17} />
                  OUVRIR UN BOOSTER
                  <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-vault-950/20 px-2 py-0.5 text-xs font-bold">
                    <Pokecoin size={13} />
                    {featured.price}
                  </span>
                </Link>
                <Link href={`/boosters/${featured.id}`} className="pv-btn pv-btn-ghost h-12 px-5 text-sm">
                  Voir la série
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-mist-400">
                <span className="inline-flex items-center gap-1.5">
                  <Layers size={13} className="text-violet-300" />
                  {featured.cardTotal} cartes à collectionner
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star size={13} className="text-amber-300" />
                  {featured.poolSize} Pokémon
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Package size={13} className="text-cyan-300" />
                  {featured.cardCount} cartes par booster
                </span>
              </div>
            </div>

            <div className="relative flex min-h-[300px] items-center justify-center sm:min-h-[380px]">
              <div
                className="absolute size-[280px] rounded-full opacity-40 blur-3xl sm:size-[360px]"
                style={{ background: featured.accent }}
              />
              <div className="absolute size-[220px] rounded-full border border-white/10 sm:size-[300px]" />
              <div className="absolute size-[260px] rounded-full border border-white/[0.06] sm:size-[350px]" />
              {[...Array(6)].map((_, index) => (
                <span
                  key={index}
                  className="pv-sparkle"
                  style={{
                    width: 4 + (index % 3),
                    height: 4 + (index % 3),
                    left: `${12 + index * 14}%`,
                    top: `${14 + ((index * 27) % 62)}%`,
                    animationDelay: `${index * 0.5}s`,
                  }}
                />
              ))}
              <div className="pv-float relative z-10 w-[186px] sm:w-[232px]">
                <BoosterPack set={featured} interactive eager />
              </div>
              {signature ? (
                <div className="absolute -right-1 bottom-0 z-20 w-[104px] rotate-[9deg] drop-shadow-[0_24px_40px_rgba(0,0,0,.8)] sm:right-2 sm:w-[136px]">
                  <PokemonCard card={signature} interactive={false} hideQuantity />
                  <div className="mt-2 rounded-xl border border-white/10 bg-vault-950/80 px-2 py-1.5 text-center backdrop-blur">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/80">
                      {RARITY_META[signature.rarity].label}
                    </p>
                    <p className="truncate text-[10px] font-semibold text-white">
                      {signature.pokemon.nameFr}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Statistiques */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={<Layers size={16} />}
          label="Cartes possédées"
          value={<CountUp value={stats.totalCards} />}
          hint={`${stats.distinctCards} cartes différentes`}
          accent="#a78bfa"
        />
        <StatTile
          icon={<BookOpen size={16} />}
          label="Pokémon découverts"
          value={<CountUp value={stats.distinctPokemon} />}
          suffix={`/ ${universe.pokemon}`}
          hint="Pokédex en cours"
          accent="#67e8f9"
        />
        <StatTile
          icon={<Package size={16} />}
          label="Boosters ouverts"
          value={<CountUp value={stats.boostersOpened} />}
          hint="Toutes séries confondues"
          accent="#fbbf24"
        />
        <StatTile
          icon={<TrendingUp size={16} />}
          label="Complétion"
          value={<CountUp value={Math.round(completion)} suffix=" %" />}
          hint={`${universe.cards} cartes au total`}
          accent="#f472b6"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Progression */}
        <section className="pv-glass rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-mist-500">
                Progression globale
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-white">Votre collection</h2>
            </div>
            <Link
              href="/collection"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-200 transition hover:text-white"
            >
              Détails <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <ProgressRing value={completion} size={104} stroke={8}>
                <span className="font-display text-xl font-extrabold text-white">
                  {Math.round(completion)}%
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  complété
                </span>
              </ProgressRing>
              <div>
                <p className="font-display text-2xl font-extrabold text-white">
                  {stats.distinctCards}
                  <span className="text-sm font-semibold text-mist-500"> / {universe.cards}</span>
                </p>
                <p className="mt-0.5 text-xs text-mist-400">cartes différentes</p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                  <Flame size={11} /> {stats.completeSets} série{stats.completeSets > 1 ? "s" : ""} complétée{stats.completeSets > 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-3">
              {generations.map((gen, index) => {
                const found = stats.pokemonByGeneration[gen.id] ?? 0;
                const total = genTotals[index];
                return (
                  <div key={gen.id}>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-mist-400">
                      <span>{gen.label}</span>
                      <span className="tabular-nums">
                        {found}/{total}
                      </span>
                    </div>
                    <ProgressBar
                      value={found}
                      max={total}
                      height={4}
                      className="mt-1.5"
                      gradient={`linear-gradient(90deg,${gen.color},${gen.color}88)`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Rares", value: stats.cardsByRarity.rare ?? 0, color: "#7dd3fc" },
              { label: "Ultra rares", value: stats.cardsByRarity.ultra_rare ?? 0, color: "#f0abfc" },
              {
                label: "Illustrations",
                value:
                  (stats.cardsByRarity.illustration_rare ?? 0) +
                  (stats.cardsByRarity.illustration_speciale ?? 0),
                color: "#fde68a",
              },
              { label: "Secrètes", value: stats.cardsByRarity.secrete ?? 0, color: "#fbbf24" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2"
              >
                <p className="font-display text-base font-bold tabular-nums" style={{ color: item.color }}>
                  {item.value}
                </p>
                <p className="text-[10px] font-medium text-mist-500">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <DailyRewardCard
          claimed={daily.claimedToday}
          reward={daily.reward}
          streak={daily.streak}
          nextStreak={daily.nextStreak}
        />
      </div>

      {/* Dernières cartes */}
      <section>
        <SectionHeader
          eyebrow="Activité récente"
          title="Dernières cartes obtenues"
          description="Les trouvailles les plus fraîches de votre vault."
          action={{ href: "/collection", label: "Toute la collection" }}
        />
        {recent.length > 0 ? (
          <div className="pv-scroll-x -mx-1 px-1">
            {recent.map((card) => (
              <Link
                key={card.id}
                href={`/collection?card=${encodeURIComponent(card.id)}`}
                className="w-[126px] sm:w-[150px]"
              >
                <PokemonCard card={card} quantity={card.quantity} interactive />
              </Link>
            ))}
          </div>
        ) : (
          <div className="pv-glass flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
            <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-violet-300">
              <Package size={24} />
            </span>
            <p className="mt-4 font-display text-lg font-bold text-white">
              Votre vault est encore vide
            </p>
            <p className="mt-1 max-w-sm text-sm text-mist-400">
              Ouvrez votre premier booster pour révéler vos premières cartes et débloquer
              votre Pokédex.
            </p>
            <Link href="/boosters" className="pv-btn pv-btn-primary mt-5 h-11 px-5 text-sm">
              Choisir un booster <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* Découvertes rares */}
      {rareCards.length > 0 ? (
        <section>
          <SectionHeader
            eyebrow="Éclats précieux"
            title="Découvertes rares"
            description="Les cartes qui font battre votre collection plus vite."
            action={{ href: "/collection?rarity=ultra_rare", label: "Voir les rares" }}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {rareCards.map((card) => (
              <Link
                key={card.id}
                href={`/collection?card=${encodeURIComponent(card.id)}`}
                className="relative"
              >
                <PokemonCard card={card} quantity={card.quantity} interactive />
                <span
                  className={cn(
                    "mt-2 block text-center text-[10px] font-bold uppercase tracking-[0.14em]",
                  )}
                  style={{ color: RARITY_META[card.rarity].color }}
                >
                  {RARITY_META[card.rarity].label}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Missions */}
      <section>
        <SectionHeader
          eyebrow="Objectifs du jour"
          title="Missions quotidiennes"
          description="Des récompenses à récupérer avant minuit."
          action={{ href: "/missions", label: "Toutes les missions" }}
        />
        <div className="grid gap-3 md:grid-cols-3">
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} compact />
          ))}
        </div>
      </section>

      {/* Boosters */}
      <section>
        <SectionHeader
          eyebrow="À collectionner"
          title="Les boosters disponibles"
          description="Sept séries, sept univers. Chaque booster possède ses propres cartes."
          action={{ href: "/boosters", label: "Tous les boosters" }}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sets.map((set) => (
            <Link key={set.id} href={`/boosters/${set.id}`} className="group block">
              <BoosterPack set={set} />
              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-white sm:text-sm">
                    {set.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-mist-500">
                    {set.owned}/{set.cardTotal} cartes
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-1 text-[10px] font-bold text-amber-100">
                  <Pokecoin size={11} />
                  {set.price}
                </span>
              </div>
              <ProgressBar
                value={set.owned}
                max={set.cardTotal}
                height={3}
                className="mt-2"
                gradient={`linear-gradient(90deg,${set.accent},${set.accent2})`}
              />
            </Link>
          ))}
        </div>
      </section>

      {favorite ? (
        <section className="pv-glass relative overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-violet-500/20 blur-3xl" />
          <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="w-[112px] shrink-0 sm:w-[132px]">
              <PokemonCard card={favorite} interactive={false} hideQuantity />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-violet-300/80">
                Votre dernière découverte
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
                {favorite.pokemon.nameFr}
              </h3>
              <p className="mt-1 text-xs text-mist-400">
                {dexNumber(favorite.pokemon.pokedexNumber)} · {RARITY_META[favorite.rarity].label}
                {favorite.setCode ? ` · ${favorite.setCode}` : ""}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist-300/85">
                {favorite.pokemon.description || "Un nouveau compagnon rejoint votre vault."}
              </p>
            </div>
            <Link
              href={`/pokedex/${favorite.pokemon.id}`}
              className="pv-btn pv-btn-ghost h-10 shrink-0 px-4 text-xs"
            >
              Fiche Pokédex <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}

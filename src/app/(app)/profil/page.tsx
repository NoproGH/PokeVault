import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Crown,
  Flame,
  History,
  Layers,
  Package,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import {
  getFavoriteCard,
  getLastOpenings,
  getPokedexProgress,
  getRewardHistory,
  getUniverse,
} from "@/lib/queries";
import { getCollectionStats } from "@/lib/game/stats";
import { getDailyStatus } from "@/lib/game/economy";
import { readShopSettings, titleLabel } from "@/lib/shop";
import { levelProgress } from "@/lib/level";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { InstallApp } from "@/components/ui/InstallApp";
import { PokemonCard } from "@/components/PokemonCard";
import { ProgressBar } from "@/components/ui/Progress";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { SectionHeader } from "@/components/ui/Section";
import { avatarSprite, formatNumber } from "@/lib/ui";
import { formatCoins } from "@/lib/coins";

export const metadata: Metadata = { title: "Profil" };

const REWARD_ICONS: Record<string, typeof Sparkles> = {
  daily: CalendarDays,
  mission: Sparkles,
  level: TrendingUp,
  shop: Package,
  booster: Package,
};

export default async function ProfilePage() {
  const user = await requireUser();
  const stats = getCollectionStats(user.id);
  const universe = getUniverse();
  const daily = getDailyStatus(user.id);
  const pokedex = getPokedexProgress(user.id);
  const shop = readShopSettings(user.settings);
  const history = getRewardHistory(user.id, 14);
  const openings = getLastOpenings(user.id, 4);
  const favorite = getFavoriteCard(user.id, user.favoriteCardId);
  const progress = levelProgress(user.level, user.experience);
  const dexTotal = pokedex.reduce((sum, entry) => sum + entry.total, 0);
  const dexFound = pokedex.reduce((sum, entry) => sum + entry.discovered, 0);
  const activeTitle = titleLabel(shop.title);

  return (
    <div className="space-y-8 pb-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 pv-glass">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_80%_at_80%_0%,rgba(139,92,246,.28),transparent_60%),radial-gradient(70%_70%_at_5%_100%,rgba(34,211,238,.14),transparent_60%)]" />
        <div className="relative flex flex-col gap-6 p-5 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <span
              className={`relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-gradient-to-br from-violet-500/30 to-cyan-400/20 ${
                shop.frame ? shop.frame : ""
              }`}
            >
              <img
                src={avatarSprite(user.avatar)}
                alt=""
                className="size-full object-contain p-1"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {user.username}
                </h1>
                {activeTitle ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-amber-400/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-100">
                    <Crown size={10} /> {activeTitle}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-mist-400">
                Niveau {user.level} · {formatNumber(user.experience)} / {progress.needed} XP
              </p>
              <div className="mt-2 w-52 max-w-full">
                <ProgressBar value={user.experience} max={progress.needed} height={5} />
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-mist-500">
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <Pokecoin size={12} /> {formatCoins(user.pokecoins)} PokéCoins
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={11} />
                  Membre depuis{" "}
                  {new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
                    new Date(user.createdAt),
                  )}
                </span>
              </p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4 lg:ml-auto lg:max-w-xl">
            {[
              {
                icon: Layers,
                label: "Cartes uniques",
                value: stats.distinctCards,
                color: "#a78bfa",
              },
              {
                icon: BookOpen,
                label: "Pokédex",
                value: `${stats.distinctPokemon}/${universe.pokemon}`,
                color: "#67e8f9",
              },
              {
                icon: Package,
                label: "Boosters",
                value: stats.boostersOpened,
                color: "#fbbf24",
              },
              {
                icon: Flame,
                label: "Série",
                value: `${Math.max(daily.streak, daily.nextStreak)} j`,
                color: "#fb7185",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
              >
                <stat.icon size={13} style={{ color: stat.color }} />
                <p className="mt-1 font-display text-lg font-extrabold tabular-nums text-white">
                  {stat.value}
                </p>
                <p className="text-[10px] text-mist-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <ProfileEditor
          initial={{
            username: user.username,
            avatar: user.avatar,
            settings: {
              reduceMotion: Boolean(user.settings.reduceMotion),
              sound: Boolean(user.settings.sound),
              haptics: user.settings.haptics !== false,
              frame: shop.frame,
              title: shop.title,
            },
            coins: user.pokecoins,
          }}
          unlocked={shop.unlocked}
        />

        <div className="min-w-0 space-y-5">
          <InstallApp />

          {favorite ? (
            <section className="pv-glass rounded-3xl p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
                Carte signature
              </p>
              <div className="mt-3 flex items-center gap-4">
                <div className="w-[92px] shrink-0">
                  <PokemonCard card={favorite} hideQuantity interactive={false} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-white">
                    {favorite.pokemon.nameFr}
                  </p>
                  <p className="text-[11px] text-mist-400">
                    {favorite.setName ?? favorite.setCode} · {favorite.setCode}
                  </p>
                  <Link
                    href={`/collection?card=${encodeURIComponent(favorite.id)}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet-200 transition hover:text-white"
                  >
                    Voir la carte <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </section>
          ) : null}

          <section className="pv-glass rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
                <History size={13} /> Historique des récompenses
              </p>
              <Link
                href="/missions"
                className="text-[10px] font-semibold text-violet-200 hover:text-white"
              >
                Missions
              </Link>
            </div>
            {history.length > 0 ? (
              <ul className="mt-3 space-y-1.5">
                {history.map((entry) => {
                  const Icon = REWARD_ICONS[entry.kind] ?? Sparkles;
                  return (
                    <li
                      key={entry.id}
                      className="flex items-center gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-2.5 py-2"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-mist-400">
                        <Icon size={13} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold text-white">
                          {entry.label}
                        </span>
                        <span className="block text-[9px] text-mist-500">
                          {new Intl.DateTimeFormat("fr-FR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          }).format(new Date(entry.createdAt))}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-[10px] font-bold">
                        {entry.coins !== 0 ? (
                          <span
                            className={
                              entry.coins > 0 ? "text-amber-200" : "text-rose-300"
                            }
                          >
                            {entry.coins > 0 ? "+" : ""}
                            {entry.coins}
                          </span>
                        ) : null}
                        {entry.xp > 0 ? (
                          <span className="ml-1.5 text-cyan-200/80">+{entry.xp} XP</span>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[11px] text-mist-500">
                Aucune récompense pour le moment. Ouvrez un booster ou récupérez votre dû quotidien.
              </p>
            )}
          </section>
        </div>
      </div>

      <section>
        <SectionHeader
          eyebrow="Progression"
          title="Votre aventure en chiffres"
          description={`${stats.completeSets} série${stats.completeSets > 1 ? "s" : ""} complétée${stats.completeSets > 1 ? "s" : ""} · ${formatNumber(stats.totalCards)} cartes au total.`}
          action={{ href: "/collection", label: "Ma collection" }}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.setProgress.map((set) => (
            <div key={set.setId} className="pv-glass rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-display text-xs font-bold text-white">{set.name}</p>
                <span className="shrink-0 text-[10px] font-bold tabular-nums text-mist-400">
                  {set.percent}%
                </span>
              </div>
              <ProgressBar value={set.owned} max={set.total || 1} height={4} className="mt-2" />
              <p className="mt-1.5 text-[10px] text-mist-500">
                {set.owned}/{set.total} cartes · {set.code}
              </p>
            </div>
          ))}
        </div>
      </section>

      {openings.length > 0 ? (
        <section>
          <SectionHeader
            eyebrow="Journal"
            title="Dernières ouvertures"
            action={{ href: "/boosters", label: "Ouvrir un booster" }}
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            {openings.map((opening) => (
              <div
                key={opening.id}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3"
              >
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-bold"
                  style={{
                    background: `${opening.accent}20`,
                    color: opening.accent,
                  }}
                >
                  {opening.code}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{opening.name}</p>
                  <p className="text-[10px] text-mist-500">
                    {opening.card_count} cartes · {opening.new_count} nouvelle
                    {opening.new_count > 1 ? "s" : ""} ·{" "}
                    {new Intl.DateTimeFormat("fr-FR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(opening.opened_at))}
                  </p>
                </div>
                <Link
                  href={`/ouvrir/${opening.booster_id}`}
                  className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] p-2 text-mist-300 transition hover:text-white"
                  aria-label="Rouvrir ce booster"
                >
                  <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="pv-glass rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
            Pokédex
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            {dexFound}
            <span className="text-sm font-semibold text-mist-500"> / {dexTotal}</span>
          </p>
          <ProgressBar value={dexFound} max={dexTotal || 1} height={4} className="mt-2" />
        </div>
        <div className="pv-glass rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
            Complétion cartes
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            {stats.distinctCards}
            <span className="text-sm font-semibold text-mist-500"> / {universe.cards}</span>
          </p>
          <ProgressBar
            value={stats.distinctCards}
            max={universe.cards || 1}
            height={4}
            className="mt-2"
          />
        </div>
        <div className="pv-glass rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
            Récompense du jour
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            {daily.claimedToday ? "Récupérée" : `${daily.reward} PokéCoins`}
          </p>
          <Link
            href="/missions"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-200 hover:text-white"
          >
            {daily.claimedToday ? "Voir les missions" : "Récupérer"} <ArrowRight size={12} />
          </Link>
        </div>
      </section>
    </div>
  );
}

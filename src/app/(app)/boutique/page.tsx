import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getSets } from "@/lib/queries";
import { getDailyStatus } from "@/lib/game/economy";
import { readShopSettings } from "@/lib/shop";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { BoosterPack } from "@/components/BoosterPack";
import { DailyRewardCard } from "@/components/game/DailyRewardCard";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { SectionHeader } from "@/components/ui/Section";
import { formatCoins } from "@/lib/coins";

export const metadata: Metadata = { title: "Boutique" };

export default async function ShopPage() {
  const user = await requireUser();
  const sets = getSets(user.id);
  const daily = getDailyStatus(user.id);
  const shop = readShopSettings(user.settings);

  return (
    <div className="space-y-8 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-300/70">
            Personnalisation
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Boutique
          </h1>
          <p className="mt-2 max-w-xl text-sm text-mist-400">
            Dépensez vos PokéCoins en cadres et titres exclusifs. Aucun achat réel, uniquement de
            la monnaie gagnée en jouant.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/15 to-transparent px-4 py-3">
          <span className="grid size-10 place-items-center rounded-xl bg-amber-400/15 text-amber-200">
            <Pokecoin size={22} />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/70">
              Votre solde
            </p>
            <p className="font-display text-xl font-extrabold tabular-nums text-amber-100">
              {formatCoins(user.pokecoins)}
            </p>
          </div>
        </div>
      </header>

      <DailyRewardCard
        claimed={daily.claimedToday}
        reward={daily.reward}
        streak={daily.streak}
        nextStreak={daily.nextStreak}
        compact
      />

      <section>
        <SectionHeader
          eyebrow="Collection de cosmétiques"
          title="Cadres & titres"
          description="Achetez une fois, équipez à volonté. Votre collection s'enrichit à chaque achat."
        />
        <ShopGrid
          coins={user.pokecoins}
          unlocked={shop.unlocked}
          frame={shop.frame}
          title={shop.title}
          avatar={user.avatar}
        />
      </section>

      <section>
        <SectionHeader
          eyebrow="Raccourcis"
          title="Boosters disponibles"
          description="Direction l'ouverture : vos PokéCoins sont acceptés partout."
          action={{ href: "/boosters", label: "Tous les boosters" }}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sets.map((set) => (
            <Link key={set.id} href={`/ouvrir/${set.id}`} className="group">
              <BoosterPack set={set} />
              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-white sm:text-sm">
                    {set.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-mist-500">{set.owned}/{set.cardTotal} cartes</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-1 text-[10px] font-bold text-amber-100">
                  <Pokecoin size={11} /> {set.price}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="pv-glass rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <ShoppingBag size={16} className="text-violet-300" />
          <p className="font-display text-sm font-bold text-white">Une économie 100 % virtuelle</p>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Gagnez en jouant",
              text: "Récompenses quotidiennes, missions et montées de niveau alimentent votre bourse.",
            },
            {
              title: "Aucun paiement",
              text: "Impossible d'acheter des PokéCoins avec de l'argent réel. Aucune carte bancaire.",
            },
            {
              title: "Collectionnez",
              text: "Chaque cosmétique acheté reste définitivement dans votre vault.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3.5"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Sparkles size={12} className="text-amber-300" />
                {item.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{item.text}</p>
            </div>
          ))}
        </div>
        <Link
          href="/missions"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 transition hover:text-white"
        >
          Gagner des PokéCoins <ArrowRight size={13} />
        </Link>
      </section>
    </div>
  );
}

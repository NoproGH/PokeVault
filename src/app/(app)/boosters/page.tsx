import type { Metadata } from "next";
import { Package, ShieldCheck, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getSets } from "@/lib/queries";
import { getCollectionStats, getPityConfig } from "@/lib/game/stats";
import { getDailyStatus } from "@/lib/game/economy";
import { syncMissions } from "@/lib/game/missions";
import { SetCard } from "@/components/game/SetCard";
import { RatesButton } from "@/components/game/RatesButton";
import { DailyRewardCard } from "@/components/game/DailyRewardCard";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { formatCoins } from "@/lib/coins";
import { ProgressBar } from "@/components/ui/Progress";

export const metadata: Metadata = { title: "Boosters" };

export default async function BoostersPage() {
  const user = await requireUser();
  syncMissions(user.id);
  const sets = getSets(user.id);
  const pity = getPityConfig();
  const stats = getCollectionStats(user.id);
  const daily = getDailyStatus(user.id);
  const totalCards = sets.reduce((sum, set) => sum + (set.cardTotal ?? 0), 0);
  const owned = sets.reduce((sum, set) => sum + set.owned, 0);

  return (
    <div className="space-y-8 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-violet-300/70">
            Séries de collection
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Boosters
          </h1>
          <p className="mt-2 max-w-xl text-sm text-mist-400">
            Sept univers, sept séries. Chaque booster possède son propre pool de Pokémon, ses
            raretés et ses cartes signature.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-amber-300/20 bg-amber-400/10 px-4 py-2.5 text-amber-100">
          <Pokecoin size={20} />
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/70">
              Solde
            </p>
            <p className="font-display text-base font-bold tabular-nums">{formatCoins(user.pokecoins)}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="pv-glass rounded-3xl p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
                Progression des séries
              </p>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {owned}
                <span className="text-sm font-semibold text-mist-500"> / {totalCards} cartes</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold text-emerald-200">
              <Sparkles size={11} />
              {stats.completeSets} série{stats.completeSets > 1 ? "s" : ""} complétée
              {stats.completeSets > 1 ? "s" : ""}
            </span>
          </div>
          <ProgressBar value={owned} max={totalCards} height={7} className="mt-3" />
          <div className="mt-4 flex flex-wrap gap-2">
            {sets.map((set) => (
              <span
                key={set.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-mist-300"
              >
                <span className="size-1.5 rounded-full" style={{ background: set.accent }} />
                {set.code}
                <span className="tabular-nums text-mist-500">{set.percent}%</span>
              </span>
            ))}
          </div>
        </div>

        <div className="pv-glass rounded-3xl p-5">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/80">
            <ShieldCheck size={13} />
            Protection malchance
          </p>
          <p className="mt-2 text-sm text-mist-300">
            {pity.enabled
              ? `${user.pityCounter} booster${user.pityCounter > 1 ? "s" : ""} sans carte rare majeure.`
              : "Système désactivé."}
          </p>
          <ProgressBar
            value={user.pityCounter}
            max={pity.hardPity}
            height={6}
            className="mt-3"
            gradient="linear-gradient(90deg,#67e8f9,#a78bfa,#f472b6)"
          />
          <p className="mt-2 text-[11px] text-mist-500">
            Garantie au {pity.hardPity}
            <sup>e</sup> booster sans {pity.minRarity.replace("_", " ")}.
          </p>
          {sets[0] ? (
            <RatesButton
              set={sets[0]}
              pity={pity}
              className="mt-3 h-8 px-3 text-[11px]"
              label="Comprendre les probabilités"
            />
          ) : null}
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <Package size={16} className="text-violet-300" />
          <h2 className="font-display text-lg font-bold text-white">Toutes les séries</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sets.map((set) => (
            <SetCard key={set.id} set={set} pity={pity} />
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
  );
}

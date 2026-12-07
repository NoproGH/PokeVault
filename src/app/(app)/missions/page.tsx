import type { Metadata } from "next";
import { Target } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMissions, syncMissions } from "@/lib/game/missions";
import { getDailyStatus } from "@/lib/game/economy";
import { getCollectionStats } from "@/lib/game/stats";
import { DailyRewardCard } from "@/components/game/DailyRewardCard";
import { MissionBoard } from "@/components/game/MissionBoard";

export const metadata: Metadata = { title: "Missions" };

export default async function MissionsPage() {
  const user = await requireUser();
  syncMissions(user.id);
  const missions = getMissions(user.id);
  const daily = getDailyStatus(user.id);
  const stats = getCollectionStats(user.id);

  return (
    <div className="space-y-7 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-amber-300/70">
            Objectifs & récompenses
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Missions
          </h1>
          <p className="mt-2 max-w-xl text-sm text-mist-400">
            Accomplissez des objectifs quotidiens, complétez votre collection et grimpez les
            niveaux pour récolter des PokéCoins.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
          <Target size={18} className="text-violet-300" />
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-mist-500">
              Niveau {user.level}
            </p>
            <p className="font-display text-sm font-bold text-white">
              {stats.distinctCards} cartes · {stats.boostersOpened} boosters
            </p>
          </div>
        </div>
      </header>

      <DailyRewardCard
        claimed={daily.claimedToday}
        reward={daily.reward}
        streak={daily.streak}
        nextStreak={daily.nextStreak}
      />

      <MissionBoard missions={missions} />
    </div>
  );
}

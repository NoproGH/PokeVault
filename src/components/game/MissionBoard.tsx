"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Sparkles, Target, Trophy, Zap } from "lucide-react";
import type { MissionView } from "@/lib/types";
import { cn, formatNumber } from "@/lib/ui";
import { MissionCard } from "@/components/game/MissionCard";

type Tab = "daily" | "collection" | "achievement";

const TABS: { id: Tab; label: string; icon: typeof Target; hint: string }[] = [
  { id: "daily", label: "Quotidiennes", icon: Zap, hint: "Renouvelées chaque jour à minuit" },
  {
    id: "collection",
    label: "Collection",
    icon: Target,
    hint: "Objectifs permanents liés à votre vault",
  },
  {
    id: "achievement",
    label: "Succès",
    icon: Trophy,
    hint: "Les grands jalons d'un dresseur accompli",
  },
];

export function MissionBoard({ missions }: { missions: MissionView[] }) {
  const [tab, setTab] = useState<Tab>("daily");

  const grouped = useMemo(
    () => ({
      daily: missions.filter((m) => m.frequency === "daily"),
      collection: missions.filter((m) => m.frequency === "collection"),
      achievement: missions.filter((m) => m.frequency === "achievement"),
    }),
    [missions],
  );

  const list = grouped[tab];
  const claimable = missions.filter((m) => m.completed && !m.claimed).length;
  const claimed = missions.filter((m) => m.claimed).length;
  const totalCoins = missions
    .filter((m) => m.completed && !m.claimed)
    .reduce((sum, m) => sum + m.rewardCoins, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "À récupérer", value: claimable, color: "#fbbf24", icon: Sparkles },
          { label: "Accomplies", value: claimed, color: "#6ee7b7", icon: CheckCircle2 },
          { label: "En attente", value: totalCoins, color: "#a78bfa", icon: Sparkles },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3 py-3"
          >
            <div className="flex items-center gap-1.5 text-mist-500">
              <stat.icon size={12} style={{ color: stat.color }} />
              <span className="truncate text-[9px] font-bold uppercase tracking-[0.12em]">
                {stat.label}
              </span>
            </div>
            <p
              className="mt-1 font-display text-xl font-extrabold tabular-nums"
              style={{ color: stat.color }}
            >
              {formatNumber(stat.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="pv-scroll-x flex gap-1.5">
        {TABS.map((item) => {
          const Icon = item.icon;
          const count = grouped[item.id].length;
          const ready = grouped[item.id].filter((m) => m.completed && !m.claimed).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition",
                tab === item.id
                  ? "border-violet-300/50 bg-violet-400/18 text-white"
                  : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/20 hover:text-white",
              )}
              aria-pressed={tab === item.id}
            >
              <Icon size={14} />
              {item.label}
              <span className="rounded-full bg-white/10 px-1.5 text-[10px] tabular-nums">{count}</span>
              {ready > 0 ? (
                <span className="size-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,.9)]" />
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-mist-500">{TABS.find((t) => t.id === tab)?.hint}</p>

      {list.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[...list]
            .sort((a, b) => {
              const aReady = a.completed && !a.claimed ? 0 : a.claimed ? 2 : 1;
              const bReady = b.completed && !b.claimed ? 0 : b.claimed ? 2 : 1;
              return aReady - bReady || a.sortOrder - b.sortOrder;
            })
            .map((mission) => (
              <MissionCard key={`${mission.id}:${mission.periodKey}`} mission={mission} />
            ))}
        </div>
      ) : (
        <div className="pv-glass rounded-3xl px-6 py-12 text-center">
          <p className="font-display text-base font-bold text-white">Aucune mission ici</p>
          <p className="mt-1 text-sm text-mist-400">Revenez bientôt pour de nouveaux objectifs.</p>
        </div>
      )}
    </div>
  );
}

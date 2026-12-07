"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Award,
  BookOpen,
  Box,
  CalendarCheck,
  Check,
  Compass,
  Crown,
  Droplets,
  Flame,
  Gem,
  Layers,
  Library,
  Medal,
  Package,
  PackageOpen,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { MissionView } from "@/lib/types";
import { cn } from "@/lib/ui";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { ProgressBar } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";

const ICONS: Record<string, LucideIcon> = {
  package: Package,
  "package-open": PackageOpen,
  sparkles: Sparkles,
  droplets: Droplets,
  layers: Layers,
  flame: Flame,
  compass: Compass,
  gem: Gem,
  trophy: Trophy,
  crown: Crown,
  library: Library,
  star: Star,
  box: Box,
  "trending-up": TrendingUp,
  award: Award,
  medal: Medal,
  "calendar-check": CalendarCheck,
  "book-open": BookOpen,
  target: Target,
};

export function MissionCard({
  mission,
  compact = false,
}: {
  mission: MissionView;
  compact?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const Icon = ICONS[mission.icon] ?? Sparkles;
  const percent = mission.target > 0 ? Math.min(100, (mission.progress / mission.target) * 100) : 0;
  const ready = mission.completed && !mission.claimed;

  async function claim() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/missions/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId: mission.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Réclamation impossible.");
      toast("Mission accomplie !", "reward", `+${data.coins} PokéCoins · +${data.xp} XP`);
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Erreur inattendue.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300",
        ready
          ? "border-amber-300/35 bg-gradient-to-br from-amber-400/12 via-white/[0.03] to-transparent shadow-[0_0_40px_-18px_rgba(251,191,36,.7)]"
          : mission.claimed
            ? "border-white/[0.05] bg-white/[0.015] opacity-60"
            : "border-white/[0.07] bg-white/[0.03] hover:border-white/15",
        compact && "p-3.5",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border",
            ready
              ? "border-amber-300/40 bg-amber-400/15 text-amber-200"
              : mission.claimed
                ? "border-white/10 bg-white/5 text-mist-500"
                : "border-white/10 bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-200",
          )}
        >
          {mission.claimed ? <Check size={18} /> : <Icon size={18} />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{mission.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-mist-400">
                {mission.description}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 text-amber-200">
                <Pokecoin size={12} /> {mission.rewardCoins}
              </span>
              {mission.rewardXp > 0 ? (
                <span className="text-cyan-200/80">+{mission.rewardXp} XP</span>
              ) : null}
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <ProgressBar
              value={mission.progress}
              max={mission.target}
              height={5}
              gradient={
                mission.claimed
                  ? "linear-gradient(90deg,#64748b,#94a3b8)"
                  : ready
                    ? "linear-gradient(90deg,#fbbf24,#fde68a)"
                    : "linear-gradient(90deg,#a78bfa,#67e8f9)"
              }
            />
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-mist-400">
              {Math.min(mission.progress, mission.target)}/{mission.target}
            </span>
          </div>

          {ready ? (
            <button
              type="button"
              onClick={claim}
              disabled={busy}
              className="pv-btn pv-btn-gold mt-2.5 h-8 w-full px-3 text-xs disabled:opacity-60"
            >
              {busy ? "Réclamation…" : "Récupérer la récompense"}
            </button>
          ) : mission.claimed ? (
            <p className="mt-2 text-[11px] font-semibold text-mist-500">Récompense récupérée</p>
          ) : (
            <p className="mt-2 text-[11px] font-medium text-mist-500">
              {mission.completed ? "Prête à récupérer" : "En cours"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

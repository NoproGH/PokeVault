"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarCheck, Flame } from "lucide-react";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/ui";

export function DailyRewardCard({
  claimed,
  reward,
  streak,
  nextStreak,
  compact = false,
}: {
  claimed: boolean;
  reward: number;
  streak: number;
  nextStreak: number;
  compact?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  async function claim() {
    if (busy || claimed) return;
    setBusy(true);
    try {
      const res = await fetch("/api/daily/claim", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Réclamation impossible.");
      toast("Récompense quotidienne récupérée !", "reward", `+${data.coins} PokéCoins · série de ${data.streak} jour${data.streak > 1 ? "s" : ""}`);
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Erreur inattendue.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={claim}
        disabled={claimed || busy}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition",
          claimed
            ? "border-white/[0.06] bg-white/[0.02] opacity-60"
            : "border-amber-300/30 bg-gradient-to-r from-amber-400/15 to-transparent hover:border-amber-300/50",
        )}
      >
        <span className="grid size-9 place-items-center rounded-xl bg-amber-400/15 text-amber-200">
          {claimed ? <CalendarCheck size={17} /> : <Flame size={17} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-white">
            {claimed ? "Récompense du jour récupérée" : "Récompense quotidienne"}
          </span>
          <span className="mt-0.5 block text-[11px] text-mist-400">
            Série de {streak || nextStreak} jour{(streak || nextStreak) > 1 ? "s" : ""}
          </span>
        </span>
        {!claimed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-1 text-[11px] font-bold text-amber-100">
            <Pokecoin size={12} /> +{reward}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-amber-400/15 via-vault-800/60 to-vault-900/80 p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-200/80">
            Connexion quotidienne
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-white">
            {claimed ? "À demain, dresseur !" : "Votre dû vous attend"}
          </h3>
          <p className="mt-1 text-xs text-mist-300/80">
            {claimed
              ? "Revenez demain pour prolonger votre série."
              : `Série de ${nextStreak} jour${nextStreak > 1 ? "s" : ""} · bonus cumulatif`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-2xl border border-amber-200/30 bg-amber-300/10 px-3 py-2 text-amber-100">
          <Flame size={16} />
          <span className="font-display text-lg font-bold tabular-nums">{streak}</span>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-vault-950/50 px-3 py-1.5">
          <Pokecoin size={17} />
          <span className="font-display text-base font-bold text-amber-100">+{reward}</span>
          <span className="text-[11px] text-mist-400">PokéCoins</span>
        </div>
        <button
          type="button"
          onClick={claim}
          disabled={claimed || busy}
          className={cn("pv-btn h-9 px-4 text-xs", claimed ? "pv-btn-ghost" : "pv-btn-gold")}
        >
          {claimed ? "Déjà récupéré" : busy ? "…" : "Récupérer"}
        </button>
      </div>

      <div className="relative mt-4 flex gap-1.5">
        {Array.from({ length: 7 }).map((_, index) => {
          const active = index < Math.min(7, Math.max(streak, nextStreak));
          return (
            <span
              key={index}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                active ? "bg-gradient-to-r from-amber-300 to-orange-400" : "bg-white/10",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

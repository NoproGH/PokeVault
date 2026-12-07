"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Crown, Loader2, Sparkles, Ticket, UserRound } from "lucide-react";
import { SHOP_ITEMS, type ShopItem } from "@/lib/shop";
import { avatarSprite, cn, formatNumber } from "@/lib/ui";
import { formatCoins } from "@/lib/coins";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { useToast } from "@/components/ui/Toast";

type Filter = "all" | "frame" | "title";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "frame", label: "Cadres" },
  { id: "title", label: "Titres" },
];

export function ShopGrid({
  coins,
  unlocked,
  frame,
  title,
  avatar,
}: {
  coins: number;
  unlocked: string[];
  frame: string | null;
  title: string | null;
  avatar: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [balance, setBalance] = useState(coins);
  const [owned, setOwned] = useState(unlocked);
  const [activeFrame, setActiveFrame] = useState(frame);
  const [activeTitle, setActiveTitle] = useState(title);

  const items = SHOP_ITEMS.filter((item) => filter === "all" || item.kind === filter);

  async function act(item: ShopItem, action: "buy" | "equip") {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const res = await fetch("/api/shop/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action impossible.");
      setBalance(data.coins);
      setOwned(data.unlocked ?? owned);
      setActiveFrame(data.frame ?? null);
      setActiveTitle(data.title ?? null);
      toast(
        action === "buy" ? "Achat confirmé" : "Équipement mis à jour",
        "reward",
        data.message,
      );
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Erreur inattendue.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pv-scroll-x flex gap-1.5">
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition",
                filter === option.id
                  ? "border-violet-300/50 bg-violet-400/18 text-white"
                  : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/20 hover:text-white",
              )}
              aria-pressed={filter === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-3.5 py-1.5 text-amber-100">
          <Pokecoin size={15} />
          <span className="font-display text-sm font-bold tabular-nums">
            {formatCoins(balance)}
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const isOwned = owned.includes(item.id);
          const isActive =
            item.kind === "frame" ? activeFrame === item.id : activeTitle === item.id;
          const busy = busyId === item.id;
          return (
            <article
              key={item.id}
              className={cn(
                "pv-glass relative overflow-hidden rounded-3xl p-4 transition",
                isActive ? "border-violet-300/40" : "hover:border-white/15",
              )}
            >
              {isActive ? (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-violet-400/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-100">
                  <Check size={10} /> Équipé
                </span>
              ) : null}

              <div className="flex items-center gap-3">
                {item.kind === "frame" ? (
                  <span className="relative grid size-14 shrink-0 place-items-center">
                    <span
                      className={cn(
                        "grid size-14 place-items-center overflow-hidden rounded-full border border-white/15 bg-vault-950",
                        item.className,
                      )}
                    >
                      <img
                        src={avatarSprite(avatar)}
                        alt=""
                        className="size-full object-contain p-1"
                      />
                    </span>
                  </span>
                ) : (
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-amber-300/25 bg-amber-400/10 text-amber-200">
                    <Crown size={22} />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-white">{item.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-mist-400">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-bold text-amber-100">
                  {isOwned ? (
                    <>
                      <Sparkles size={12} /> Possédé
                    </>
                  ) : (
                    <>
                      <Pokecoin size={12} /> {formatNumber(item.price)}
                    </>
                  )}
                </span>
                {isOwned ? (
                  <button
                    type="button"
                    onClick={() => act(item, "equip")}
                    disabled={busy || isActive}
                    className={cn(
                      "pv-btn h-9 px-4 text-xs",
                      isActive ? "pv-btn-ghost opacity-60" : "pv-btn-primary",
                    )}
                  >
                    {busy ? <Loader2 size={13} className="animate-spin" /> : null}
                    {isActive ? "Actif" : "Équiper"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => act(item, "buy")}
                    disabled={busy || balance < item.price}
                    className="pv-btn pv-btn-primary h-9 px-4 text-xs disabled:opacity-50"
                  >
                    {busy ? <Loader2 size={13} className="animate-spin" /> : null}
                    Acheter
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-cyan-200">
          <Ticket size={14} /> Comment gagner des PokéCoins ?
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-mist-400">
          Les PokéCoins sont une monnaie virtuelle, sans aucune valeur réelle et impossible à
          acheter. Récupérez la récompense quotidienne, accomplissez vos missions et progressez en
          niveau pour en obtenir davantage.
        </p>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-mist-500">
        <UserRound size={12} /> Les cadres et titres s&apos;appliquent immédiatement à votre profil.
      </div>
    </div>
  );
}

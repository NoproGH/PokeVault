"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Home,
  Layers,
  Package,
  ShoppingBag,
  Target,
  User as UserIcon,
  Flame,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn, avatarSprite } from "@/lib/ui";
import { formatCoins } from "@/lib/coins";
import { levelProgress } from "@/lib/level";
import { Pokecoin } from "@/components/ui/Pokecoin";
import { ProgressBar } from "@/components/ui/Progress";
import { BallMark } from "@/components/ui/Pokecoin";

type NavUser = {
  username: string;
  avatar: string;
  level: number;
  experience: number;
  pokecoins: number;
  isAdmin: boolean;
};

const NAV = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/boosters", label: "Boosters", icon: Package },
  { href: "/collection", label: "Collection", icon: Layers },
  { href: "/pokedex", label: "Pokédex", icon: BookOpen },
  { href: "/missions", label: "Missions", icon: Target },
  { href: "/boutique", label: "Boutique", icon: ShoppingBag },
  { href: "/profil", label: "Profil", icon: UserIcon },
];

const MOBILE_NAV = NAV.slice(0, 5);

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="relative grid size-10 place-items-center rounded-2xl border border-white/15 bg-gradient-to-br from-violet-500/30 via-white/5 to-cyan-400/25 shadow-[0_0_24px_-6px_rgba(139,92,246,.8)]">
        <span className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 transition group-hover:opacity-100" />
        <BallMark size={22} className="text-white" />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.05rem] font-extrabold tracking-[0.16em] text-white max-[359px]:text-[0.95rem]">
            POKÉVAULT
          </span>
          <span className="mt-1 text-[0.55rem] font-semibold tracking-[0.34em] text-mist-500">
            COLLECTION
          </span>
        </span>
      ) : null}
    </Link>
  );
}

function Avatar({
  avatar,
  size = 40,
  frame,
}: {
  avatar: string;
  size?: number;
  frame?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-violet-500/30 to-cyan-400/20",
        frame,
      )}
      style={{ width: size, height: size }}
    >
      <img
        src={avatarSprite(avatar)}
        alt=""
        className="size-full object-contain p-0.5"
        loading="lazy"
      />
    </span>
  );
}

export function AppFrame({
  user,
  claimable,
  frame,
  children,
}: {
  user: NavUser;
  claimable: number;
  frame?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const progress = levelProgress(user.level, user.experience);
  const immersive = pathname.startsWith("/ouvrir/");

  return (
    <div className="relative min-h-dvh">
      {/* Sidebar desktop */}
      <aside className="fixed left-0 top-0 z-40 hidden h-dvh w-[264px] flex-col border-r border-white/[0.06] bg-vault-950/70 px-5 py-6 backdrop-blur-2xl lg:flex">
        <div className="px-1">
          <Logo />
        </div>

        <nav className="mt-9 flex flex-col gap-1.5">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-violet-500/20 via-white/[0.05] to-transparent text-white shadow-[inset_0_1px_0_rgba(255,255,255,.08)]"
                    : "text-mist-400 hover:bg-white/[0.04] hover:text-mist-100",
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-violet-400 to-cyan-300 shadow-[0_0_12px_rgba(139,92,246,.9)]" />
                ) : null}
                <Icon size={18} className={cn(active && "text-violet-200")} />
                <span>{item.label}</span>
                {item.href === "/missions" && claimable > 0 ? (
                  <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-[0_0_12px_rgba(244,63,94,.8)]">
                    {claimable}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-500">
            <span>Niveau {user.level}</span>
            <span>{Math.round(progress.percent)} %</span>
          </div>
          <ProgressBar value={user.experience} max={progress.needed} className="mt-2.5" height={5} />
          <p className="mt-2 text-[11px] text-mist-500">
            {user.experience} / {progress.needed} XP
          </p>
        </div>

        <div className="mt-auto pt-4">
          <Link
            href="/profil"
            className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.06] to-transparent p-3 transition hover:border-white/15"
          >
            <Avatar avatar={user.avatar} size={42} frame={frame} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <span className="truncate">{user.username}</span>
                {user.isAdmin ? (
                  <span className="shrink-0 rounded-full border border-amber-300/40 bg-amber-400/15 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.12em] text-amber-200">
                    Admin
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-amber-200/90">
                <Pokecoin size={13} />
                {formatCoins(user.pokecoins)}
              </p>
            </div>
            <Flame size={15} className="text-mist-500 transition group-hover:text-amber-300" />
          </Link>
        </div>
      </aside>

      {/* Header mobile */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-vault-950/75 backdrop-blur-2xl lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 max-[359px]:gap-1.5 max-[359px]:px-3">
          <Logo />
          <div className="flex items-center gap-2">
            <Link
              href="/boutique"
              className="flex h-9 items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 text-xs font-bold text-amber-100"
            >
              <Pokecoin size={15} />
              {formatCoins(user.pokecoins)}
            </Link>
            <Link href="/profil" aria-label="Profil">
              <Avatar avatar={user.avatar} size={36} frame={frame} />
            </Link>
          </div>
        </div>
      </header>

      <div className="lg:pl-[264px]">
        <main
          className={cn(
            "mx-auto w-full max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-8",
            immersive ? "pb-8" : "pv-bottom-safe",
          )}
        >
          {children}
        </main>
      </div>

      {/* Navigation mobile (masquée pendant l'ouverture, expérience immersive) */}
      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.08] bg-vault-950/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden",
          immersive && "hidden",
        )}
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-2">
          {MOBILE_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors",
                  active ? "text-white" : "text-mist-500",
                )}
              >
                <span
                  className={cn(
                    "relative grid size-9 place-items-center rounded-2xl transition-all",
                    active
                      ? "bg-gradient-to-br from-violet-500/30 to-cyan-400/15 shadow-[0_0_20px_-6px_rgba(139,92,246,.9)]"
                      : "",
                  )}
                >
                  <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
                  {item.href === "/missions" && claimable > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,.9)]" />
                  ) : null}
                </span>
                {item.label}
                {active ? (
                  <span className="absolute -top-px h-[2px] w-8 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

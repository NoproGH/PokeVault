import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/ui";

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow ? (
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-violet-300/80">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-mist-400">{description}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-mist-200 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
        >
          {action.label}
          <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function StatTile({
  icon,
  label,
  value,
  suffix,
  accent = "#a78bfa",
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  suffix?: string;
  accent?: string;
  hint?: string;
}) {
  return (
    <div className="pv-glass relative overflow-hidden rounded-2xl p-4">
      <div
        className="pointer-events-none absolute -right-6 -top-8 size-24 rounded-full opacity-40 blur-2xl"
        style={{ background: accent }}
      />
      <div className="relative flex items-center gap-2 text-mist-400">
        <span style={{ color: accent }}>{icon}</span>
        <span className="text-[10px] font-bold uppercase tracking-[0.18em]">{label}</span>
      </div>
      <p className="relative mt-2.5 font-display text-2xl font-extrabold tabular-nums text-white">
        {value}
        {suffix ? <span className="ml-1 text-sm font-semibold text-mist-400">{suffix}</span> : null}
      </p>
      {hint ? <p className="relative mt-1 text-[11px] text-mist-500">{hint}</p> : null}
    </div>
  );
}

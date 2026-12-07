import { cn } from "@/lib/ui";

export function Pokecoin({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="pc-gold" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#pc-gold)" stroke="#fde68a" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="7.4" fill="none" stroke="#7c2d12" strokeOpacity=".35" strokeWidth="1" />
      <path d="M12 5.2a6.8 6.8 0 0 1 6.6 5.2H14a2.2 2.2 0 0 0-4 0H5.4A6.8 6.8 0 0 1 12 5.2Z" fill="#fff7ed" />
      <path d="M5.4 13.6H10a2.2 2.2 0 0 0 4 0h4.6a6.8 6.8 0 0 1-13.2 0Z" fill="#fff7ed" />
      <circle cx="12" cy="12" r="2.3" fill="#0f172a" stroke="#fff7ed" strokeWidth="1.1" />
      <circle cx="12" cy="12" r=".9" fill="#fbbf24" />
    </svg>
  );
}

export function CoinAmount({
  value,
  size = 16,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-semibold tabular-nums", className)}>
      <Pokecoin size={size} />
      {new Intl.NumberFormat("fr-FR").format(value)}
    </span>
  );
}

export function BallMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={className} aria-hidden>
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M2 16h11M19 16h11" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

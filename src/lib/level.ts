export function xpThreshold(level: number): number {
  return 250 + (level - 1) * 110;
}

export function levelProgress(level: number, experience: number) {
  const needed = xpThreshold(level);
  return { needed, percent: Math.max(0, Math.min(100, (experience / needed) * 100)) };
}

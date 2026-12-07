// Solde « infini » des comptes administrateurs. On stocke une valeur plafond
// plutôt que Infinity (non sérialisable en JSON et interdit par SQLite) et on
// affiche ∞ partout où le solde dépasse ce seuil.
export const INFINITE_COINS = 999_999_999;

export function isInfiniteCoins(value: number): boolean {
  return Number.isFinite(value) && value >= INFINITE_COINS;
}

export function formatCoins(value: number): string {
  if (isInfiniteCoins(value)) return "∞";
  return new Intl.NumberFormat("fr-FR").format(value);
}

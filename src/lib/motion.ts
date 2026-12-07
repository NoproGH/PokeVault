/**
 * Préférence d'animation de PokéVault.
 *
 * Elle est volontairement indépendante de `prefers-reduced-motion` : sur
 * certains postes gérés, ce drapeau est forcé par la stratégie d'entreprise
 * (ou par l'extension de sécurité) et coupait toute la cérémonie d'ouverture.
 * L'utilisateur garde la main via le réglage « Réduire les animations » du
 * profil ou le bouton « Effets » de l'ouverture.
 */
export const MOTION_STORAGE_KEY = "pv_reduce_motion";

export function readReducedMotion(): boolean {
  if (typeof window === "undefined") return false;

  const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
  if (stored === "1") return true;
  if (stored === "0") return false;

  return document.documentElement.classList.contains("pv-reduce-motion");
}

export function applyReducedMotion(reduced: boolean): void {
  if (typeof window === "undefined") return;

  document.documentElement.classList.toggle("pv-reduce-motion", reduced);
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, reduced ? "1" : "0");
  } catch {
    /* stockage optionnel (navigation privée) */
  }
}

"use client";

/**
 * Retour haptique.
 *
 * L'API Vibration n'existe qu'en contexte sécurisé et Chrome/Android ignore tout
 * appel tant que l'utilisateur n'a pas touché la page (activation « sticky »).
 * On centralise donc les motifs ici : les composants appellent `haptic()`, qui
 * ne fait rien (sans erreur) sur les navigateurs ou appareils non compatibles,
 * notamment iOS/Safari qui ne l'implémente pas.
 */

const STORAGE_KEY = "pv_haptics";

/**
 * Motifs calibrés pour les moteurs Android : sous ~10 ms, la vibration est
 * souvent trop faible pour être perçue, et au-delà de ~80 ms elle devient
 * envahissante sur un simple appui.
 */
export const HAPTIC = {
  /** Appui courant (bouton, lien, carte). */
  tick: 12,
  /** Action validée (déchirure terminée, carte suivante). */
  tap: 18,
  /** Carte rare révélée. */
  reveal: [22, 26, 40] as number[],
  /** Carte très rare révélée. */
  revealRare: [26, 34, 56] as number[],
  /** Carte mythique révélée. */
  revealMythic: [30, 34, 70] as number[],
  /** Collection complétée / fin de série. */
  reward: [18, 24, 18] as number[],
} as const;

let enabled = true;

/** Préférence locale : activée par défaut. */
export function readHapticsPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

export function applyHapticsPreference(value: boolean) {
  enabled = value;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* stockage optionnel (navigation privée) */
  }
}

export function hapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/**
 * Déclenche un motif de vibration. Renvoie `true` seulement si le navigateur a
 * réellement accepté la demande (utile pour diagnostiquer un blocage système).
 */
export function haptic(pattern: number | readonly number[]): boolean {
  if (!enabled || typeof navigator === "undefined") return false;
  if (typeof navigator.vibrate !== "function") return false;
  if (typeof document !== "undefined" && document.visibilityState !== "visible") return false;
  try {
    return navigator.vibrate(pattern as number | number[]);
  } catch {
    return false;
  }
}

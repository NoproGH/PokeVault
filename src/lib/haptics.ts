"use client";

/**
 * Retour haptique.
 *
 * L'API Vibration n'existe qu'en contexte sécurisé et Chrome/Android refuse tout
 * appel tant que l'utilisateur n'a pas touché la page (activation « sticky »).
 * On centralise donc les motifs ici : les composants appellent `haptic()`, qui
 * ne fait rien (sans erreur) sur les navigateurs ou appareils non compatibles,
 * notamment iOS/Safari qui ne l'implémente pas.
 */

const STORAGE_KEY = "pv_haptics";

/**
 * Motifs calibrés pour les moteurs Android. Chromium tronque les impulsions
 * mais n'ajuste pas leur intensité : en dessous de ~15 ms, beaucoup de moteurs
 * (dont les moteurs linéaires Samsung) ne produisent qu'un bredouillement
 * inaudible. On reste donc sur des impulsions franches mais courtes.
 */
export const HAPTIC = {
  /** Appui courant (bouton, lien, carte). */
  tick: 16,
  /** Déchirure en cours : impulsion courte réémise pendant le glissement. */
  tear: 20,
  /** Action validée (déchirure terminée, carte suivante). */
  tap: 30,
  /** Carte rare révélée. */
  reveal: [35, 40, 55] as number[],
  /** Carte très rare révélée. */
  revealRare: [45, 45, 75] as number[],
  /** Carte mythique révélée. */
  revealMythic: [55, 45, 100] as number[],
  /** Collection complétée / fin de série. */
  reward: [30, 35, 30] as number[],
  /** Motif long du bouton de test : impossible à confondre avec un appui. */
  test: [70, 90, 70, 90, 160] as number[],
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

export function hapticsEnabled(): boolean {
  return enabled;
}

export function hapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/**
 * Interrompt une vibration en cours. Utile pour les motifs longs qui suivent un
 * geste (déchirure) : on ne veut pas qu'ils continuent après le relâchement.
 */
export function stopHaptic(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
  try {
    return navigator.vibrate(0);
  } catch {
    return false;
  }
}

/** Chrome n'honore la vibration qu'après une première interaction. */
export function hasUserActivation(): boolean {
  if (typeof navigator === "undefined") return false;
  if (!navigator.userActivation) return true; // API absente : on tente quand même
  return navigator.userActivation.hasBeenActive;
}

/**
 * Déclenche un motif de vibration. Renvoie `true` seulement si le navigateur a
 * réellement accepté la demande (utile pour diagnostiquer un blocage système).
 */
export function haptic(pattern: number | readonly number[]): boolean {
  if (!enabled || typeof navigator === "undefined") return false;
  if (typeof navigator.vibrate !== "function") return false;
  if (typeof document !== "undefined" && document.visibilityState !== "visible") return false;
  if (!hasUserActivation()) return false;
  try {
    return navigator.vibrate(pattern as number | number[]);
  } catch {
    return false;
  }
}

/**
 * Diagnostic utilisé par le bouton « Tester » du profil : distingue une API
 * absente, un appel bloqué faute d'activation, et un appel accepté par le
 * navigateur (mais potentiellement muet à cause du mode silencieux).
 */
export function testHaptic(): {
  supported: boolean;
  activated: boolean;
  sent: boolean;
} {
  const supported = hapticsSupported();
  const activated = hasUserActivation();
  if (!supported || !activated) return { supported, activated, sent: false };
  let sent = false;
  try {
    // Test volontairement indépendant de la préférence : on veut savoir si le
    // téléphone accepte la vibration, même si l'utilisateur l'a désactivée.
    sent = navigator.vibrate(HAPTIC.test as unknown as number[]);
  } catch {
    sent = false;
  }
  return { supported, activated, sent };
}

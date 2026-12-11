"use client";

import { useEffect } from "react";
import { applyHapticsPreference, haptic, HAPTIC, readHapticsPreference } from "@/lib/haptics";

/**
 * Retour haptique global : un léger tic sur tout élément réellement actionnable.
 * Cela évite d'avoir à instrumenter chaque bouton de l'application, tout en
 * gardant un seul point de contrôle (préférence locale + détection tactile).
 */
const SELECTOR =
  "button, a[href], [role='button'], summary, label[for], [data-haptic]";

export function HapticFeedback() {
  useEffect(() => {
    applyHapticsPreference(readHapticsPreference());

    let last = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerType === "mouse") return;
      const target = event.target as Element | null;
      const element = target?.closest?.(SELECTOR);
      if (!element) return;
      if (element.getAttribute("aria-disabled") === "true") return;
      if (element instanceof HTMLButtonElement && element.disabled) return;

      // Un appui peut déclencher plusieurs pointerdown (icône + span) : on
      // limite la cadence pour ne pas hacher le moteur.
      const now = performance.now();
      if (now - last < 50) return;
      last = now;

      haptic(HAPTIC.tick);
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, []);

  return null;
}

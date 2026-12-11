"use client";

import { useEffect } from "react";
import { applyHapticsPreference, haptic, HAPTIC, readHapticsPreference } from "@/lib/haptics";

/**
 * Retour haptique global : un léger tic sur tout élément réellement actionnable.
 *
 * On écoute `click` et non `pointerdown` : Chrome/Android n'honore une vibration
 * qu'une fois la page activée par un geste, et cette activation est garantie au
 * moment du `click` (alors qu'elle peut manquer sur le tout premier
 * `pointerdown`). Le délai ajouté est imperceptible, et le garde-fou de cadence
 * évite de vibrer deux fois quand un appui déclenche plusieurs éléments.
 */
const SELECTOR =
  "button, a[href], [role='button'], summary, label[for], [data-haptic]";

export function HapticFeedback() {
  useEffect(() => {
    applyHapticsPreference(readHapticsPreference());

    let last = 0;

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const element = target?.closest?.(SELECTOR);
      if (!element) return;
      if (element.getAttribute("aria-disabled") === "true") return;
      if (element instanceof HTMLButtonElement && element.disabled) return;

      const now = performance.now();
      if (now - last < 60) return;
      last = now;

      haptic(HAPTIC.tick);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

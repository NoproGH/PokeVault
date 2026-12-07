"use client";

import { useEffect, useState } from "react";
import { applyReducedMotion, readReducedMotion } from "@/lib/motion";

const QUICK_KEY = "pv_quick";
const SOUND_KEY = "pv_sound";

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, value ? "1" : "0");
  } catch {
    /* stockage optionnel (navigation privée) */
  }
}

/**
 * Préférences de la cérémonie : ouverture rapide, son et réduction des
 * animations. Elles sont lues après le montage pour éviter tout écart
 * d'hydratation, puis persistées localement.
 */
export function useOpeningPreferences() {
  const [quick, setQuick] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setQuick(readFlag(QUICK_KEY));
    setSoundOn(readFlag(SOUND_KEY));
    const reduced = readReducedMotion();
    setReducedMotion(reduced);
    document.documentElement.classList.toggle("pv-reduce-motion", reduced);
  }, []);

  function toggleQuick() {
    setQuick((value) => {
      const next = !value;
      writeFlag(QUICK_KEY, next);
      return next;
    });
  }

  function toggleSound() {
    setSoundOn((value) => {
      const next = !value;
      writeFlag(SOUND_KEY, next);
      return next;
    });
  }

  function toggleMotion() {
    setReducedMotion((value) => {
      const next = !value;
      applyReducedMotion(next);
      return next;
    });
  }

  return {
    quick,
    soundOn,
    reducedMotion,
    toggleQuick,
    toggleSound,
    toggleMotion,
  };
}

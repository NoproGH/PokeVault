"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { OpeningResult } from "@/lib/types";

export type OpenPackOutcome =
  | { ok: true; result: OpeningResult }
  | { ok: false; duplicate: true }
  | { ok: false; error: string };

/**
 * Appel d'ouverture idempotent. Le `requestId` est conservé en cas d'échec
 * pour qu'un nouvel essai retombe sur le même tirage côté serveur. Le délai
 * minimum évite qu'une réponse très rapide fasse clignoter la cérémonie.
 */
export function usePackOpener(setId: string) {
  const [result, setResult] = useState<OpeningResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);
  const delayTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (delayTimer.current) window.clearTimeout(delayTimer.current);
    };
  }, []);

  const openPack = useCallback(
    async (modeQuick: boolean, reducedMotion: boolean): Promise<OpenPackOutcome> => {
      if (inFlightRef.current) {
        return { ok: false, duplicate: true };
      }

      inFlightRef.current = true;
      setBusy(true);
      setError(null);
      const requestId = pendingRef.current ?? crypto.randomUUID();
      pendingRef.current = requestId;
      const startedAt = Date.now();

      try {
        const response = await fetch("/api/boosters/open", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ setId, requestId, quick: modeQuick }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Ouverture impossible.");

        const minimum = modeQuick || reducedMotion ? 220 : 900;
        const remaining = minimum - (Date.now() - startedAt);
        if (remaining > 0) {
          await new Promise<void>((resolve) => {
            delayTimer.current = window.setTimeout(resolve, remaining);
          });
        }

        const opening = data as OpeningResult;
        pendingRef.current = null;
        setResult(opening);
        return { ok: true, result: opening };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Une erreur est survenue.";
        setError(message);
        return { ok: false, error: message };
      } finally {
        delayTimer.current = null;
        inFlightRef.current = false;
        setBusy(false);
      }
    },
    [setId],
  );

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
    pendingRef.current = null;
    inFlightRef.current = false;
  }, []);

  return { result, busy, error, openPack, clear };
}

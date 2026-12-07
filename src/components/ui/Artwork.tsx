"use client";

import { useEffect, useState } from "react";
import { artworkFallback, cn } from "@/lib/ui";

/**
 * Illustration avec repli en deux temps : source principale (par exemple le
 * sprite shiny), puis secours optionnel (l'illustration normale), puis
 * vignette générique. Le compteur est réinitialisé dès que l'URL change.
 */
export function Artwork({
  src,
  fallbackSrc,
  alt,
  name,
  className,
  eager = false,
}: {
  src?: string | null;
  fallbackSrc?: string | null;
  alt?: string;
  name: string;
  className?: string;
  eager?: boolean;
}) {
  const candidates = [src, fallbackSrc].filter(
    (value): value is string => typeof value === "string" && value.length > 0,
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [src, fallbackSrc]);

  const resolved = candidates[step] ?? artworkFallback(name);

  return (
    <img
      src={resolved}
      alt={alt ?? name}
      className={cn("select-none", className)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onError={() => setStep((current) => Math.min(current + 1, candidates.length))}
    />
  );
}

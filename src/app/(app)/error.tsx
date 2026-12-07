"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[pokevault]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <span className="grid size-16 place-items-center rounded-3xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
        <AlertTriangle size={28} />
      </span>
      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.3em] text-rose-300/70">
        Une perturbation
      </p>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
        Le vault a vacillé
      </h1>
      <p className="mt-2 max-w-md text-sm text-mist-400">
        Une erreur inattendue est survenue. Vos cartes et vos PokéCoins sont en sécurité.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="pv-btn pv-btn-primary h-11 px-5 text-sm">
          <RotateCcw size={15} /> Réessayer
        </button>
        <Link href="/" className="pv-btn pv-btn-ghost h-11 px-5 text-sm">
          <Home size={15} /> Accueil
        </Link>
      </div>
    </div>
  );
}

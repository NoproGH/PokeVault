import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="pointer-events-none absolute size-72 rounded-full bg-violet-500/20 blur-[100px]" />
      <span className="relative grid size-16 place-items-center rounded-3xl border border-white/10 bg-white/[0.04] text-violet-300">
        <Compass size={28} />
      </span>
      <p className="relative mt-5 text-[10px] font-bold uppercase tracking-[0.3em] text-violet-300/70">
        Erreur 404
      </p>
      <h1 className="relative mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
        Cette page s&apos;est perdue dans les hautes herbes
      </h1>
      <p className="relative mt-2 max-w-md text-sm text-mist-400">
        Le booster, la carte ou la page que vous cherchez n&apos;existe pas ou plus.
      </p>
      <div className="relative mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="pv-btn pv-btn-primary h-11 px-5 text-sm">
          <Home size={15} /> Retour à l&apos;accueil
        </Link>
        <Link href="/boosters" className="pv-btn pv-btn-ghost h-11 px-5 text-sm">
          Voir les boosters
        </Link>
      </div>
    </div>
  );
}

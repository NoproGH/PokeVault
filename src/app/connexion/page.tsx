import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Sparkles, Layers, Gem } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSets } from "@/lib/queries";
import { BoosterPack } from "@/components/BoosterPack";
import { AuthForm } from "@/components/auth/AuthForm";
import { Logo } from "@/components/layout/AppFrame";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Créez votre compte PokéVault et commencez votre collection.",
};

export default async function AuthPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  const sets = getSets(null);
  const featured = sets.find((set) => set.id === "dimensions-cosmiques") ?? sets[0];

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="mx-auto grid min-h-dvh w-full max-w-[1400px] items-center gap-10 px-5 py-8 lg:grid-cols-[1.05fr_.95fr] lg:px-12">
        <div className="relative order-2 lg:order-1">
          <div className="absolute -left-20 top-10 size-72 rounded-full bg-violet-600/25 blur-[100px]" />
          <div className="relative">
            <Logo />
            <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-200">
              <Sparkles size={13} />
              Collection premium
            </div>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[3.6rem]">
              Collectionnez
              <span className="pv-gradient-text"> l&apos;extraordinaire.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-mist-300/85">
              Ouvrez des boosters, révélez des cartes holographiques et complétez un
              Pokédex vivant. Chaque ouverture est un moment suspendu.
            </p>

            <div className="mt-8 grid max-w-lg gap-3 sm:grid-cols-3">
              {[
                { icon: Sparkles, title: "7 séries", text: "Boosters thématiques" },
                { icon: Layers, title: "547 cartes", text: "8 raretés, 5 variantes" },
                { icon: Gem, title: "493 Pokémon", text: "Pokédex gén. I à IV" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 backdrop-blur"
                >
                  <item.icon size={17} className="text-violet-300" />
                  <p className="mt-2 font-display text-sm font-bold text-white">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-mist-500">{item.text}</p>
                </div>
              ))}
            </div>

            {featured ? (
              <div className="relative mt-10 hidden max-w-[280px] lg:block">
                <div className="absolute -inset-8 rounded-full bg-violet-500/20 blur-3xl" />
                <div className="pv-float relative">
                  <BoosterPack set={featured} interactive eager />
                </div>
                <div className="absolute -right-24 top-10 w-40 rotate-12 opacity-90">
                  <div className="rounded-2xl border border-white/10 bg-vault-800/80 p-3 backdrop-blur">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-amber-200/80">
                      Carte signature
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-white">Arceus</p>
                    <p className="text-[10px] text-mist-400">Secrète · COS</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-lg">
          <AuthForm />
        </div>
      </div>
    </div>
  );
}

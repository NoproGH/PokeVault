import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getPokedex, getPokedexProgress } from "@/lib/queries";
import { syncMissions } from "@/lib/game/missions";
import { PokedexBrowser } from "@/components/pokedex/PokedexBrowser";

export const metadata: Metadata = { title: "Pokédex" };

export default async function PokedexPage() {
  const user = await requireUser();
  syncMissions(user.id);
  const entries = getPokedex(user.id);
  const progress = getPokedexProgress(user.id);

  return <PokedexBrowser entries={entries} progress={progress} />;
}

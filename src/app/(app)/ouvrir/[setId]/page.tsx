import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSet, getSets } from "@/lib/queries";
import { getPityConfig } from "@/lib/game/stats";
import { OpeningExperience } from "@/components/opening/OpeningExperience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ setId: string }>;
}): Promise<Metadata> {
  const { setId } = await params;
  const set = getSet(setId);
  return { title: set ? `Ouvrir · ${set.name}` : "Ouverture" };
}

export default async function OpenBoosterPage({
  params,
}: {
  params: Promise<{ setId: string }>;
}) {
  const user = await requireUser();
  const { setId } = await params;
  const set = getSet(setId, user.id);
  if (!set) notFound();

  const pity = getPityConfig();
  const sets = getSets(user.id);

  return (
    <OpeningExperience
      set={set}
      sets={sets.length > 0 ? sets : [set]}
      pity={pity}
      coins={user.pokecoins}
    />
  );
}

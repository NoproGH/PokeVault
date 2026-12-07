import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getAllCards, getPokemonNameMap, getSets } from "@/lib/queries";
import { CollectionBrowser } from "@/components/collection/CollectionBrowser";

export const metadata: Metadata = { title: "Collection" };

type SearchParams = Promise<{
  q?: string;
  type?: string;
  gen?: string;
  rarity?: string;
  set?: string;
  variant?: string;
  sort?: string;
  own?: string;
  card?: string;
}>;

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const cards = getAllCards(user.id);
  const sets = getSets(user.id).map((set) => ({
    id: set.id,
    name: set.name,
    code: set.code,
    accent: set.accent,
    accent2: set.accent2,
  }));
  const nameMap = getPokemonNameMap();

  return (
    <CollectionBrowser
      cards={cards}
      sets={sets}
      nameMap={nameMap}
      favoriteCardId={user.favoriteCardId}
      initial={{
        q: params.q,
        type: params.type,
        gen: params.gen,
        rarity: params.rarity,
        set: params.set,
        variant: params.variant,
        sort: params.sort,
        own: params.own,
        card: params.card,
      }}
    />
  );
}

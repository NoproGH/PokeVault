export type ShopItem = {
  id: string;
  kind: "frame" | "title";
  name: string;
  description: string;
  price: number;
  /** Classe CSS appliquée à l'avatar (cadres uniquement). */
  className?: string;
  /** Libellé affiché sous le nom du dresseur (titres uniquement). */
  label?: string;
};

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: "frame-aurora",
    kind: "frame",
    name: "Cadre Aurore",
    description: "Un halo violet et cyan qui danse autour de votre avatar.",
    price: 300,
    className: "pv-frame-aurora",
  },
  {
    id: "frame-ember",
    kind: "frame",
    name: "Cadre Braise",
    description: "Des braises dorées pour les dresseurs au tempérament de feu.",
    price: 350,
    className: "pv-frame-ember",
  },
  {
    id: "frame-ocean",
    kind: "frame",
    name: "Cadre Océan",
    description: "Une onde profonde aux reflets turquoise.",
    price: 350,
    className: "pv-frame-ocean",
  },
  {
    id: "frame-gold",
    kind: "frame",
    name: "Cadre Or massif",
    description: "Réservé aux collections qui brillent déjà de mille feux.",
    price: 550,
    className: "pv-frame-gold",
  },
  {
    id: "frame-void",
    kind: "frame",
    name: "Cadre Néant",
    description: "Un anneau d'ombre et de lumière, aussi rare qu'une carte secrète.",
    price: 700,
    className: "pv-frame-void",
  },
  {
    id: "title-explorer",
    kind: "title",
    name: "Titre · Explorateur",
    description: "Pour ceux qui ouvrent chaque série avec curiosité.",
    price: 250,
    label: "Explorateur",
  },
  {
    id: "title-hunter",
    kind: "title",
    name: "Titre · Chasseur de secrètes",
    description: "Parce que les cartes dorées ne se laissent pas faire.",
    price: 400,
    label: "Chasseur de secrètes",
  },
  {
    id: "title-elite",
    kind: "title",
    name: "Titre · Dresseur d'élite",
    description: "La marque des collections déjà bien garnies.",
    price: 650,
    label: "Dresseur d'élite",
  },
  {
    id: "title-legend",
    kind: "title",
    name: "Titre · Légende du vault",
    description: "Le titre ultime. Seuls les plus patients l'arborent.",
    price: 900,
    label: "Légende du vault",
  },
];

export function getShopItem(id: string): ShopItem | null {
  return SHOP_ITEMS.find((item) => item.id === id) ?? null;
}

export type ShopSettings = {
  unlocked?: string[];
  frame?: string | null;
  title?: string | null;
  reduceMotion?: boolean;
  sound?: boolean;
  haptics?: boolean;
};

export function readShopSettings(settings: Record<string, unknown>): Required<
  Pick<ShopSettings, "unlocked" | "frame" | "title">
> {
  const unlocked = Array.isArray(settings.unlocked)
    ? settings.unlocked.filter((value): value is string => typeof value === "string")
    : [];
  const frame = typeof settings.frame === "string" ? settings.frame : null;
  const title = typeof settings.title === "string" ? settings.title : null;
  return { unlocked, frame, title };
}

export function frameClass(frame: string | null | undefined): string {
  if (!frame) return "";
  const item = getShopItem(frame);
  return item?.kind === "frame" ? item.className ?? "" : "";
}

export function titleLabel(title: string | null | undefined): string | null {
  if (!title) return null;
  const item = getShopItem(title);
  return item?.kind === "title" ? item.label ?? null : null;
}

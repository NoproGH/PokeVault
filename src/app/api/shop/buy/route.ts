import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { get, run, transaction } from "@/lib/db";
import { GameError } from "@/lib/game/economy";
import { apiError } from "@/lib/api";
import { getShopItem, readShopSettings, SHOP_ITEMS } from "@/lib/shop";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  itemId: z.string().min(1).max(60),
  action: z.enum(["buy", "equip"]),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Article invalide." }, { status: 400 });
    }
    const item = getShopItem(parsed.data.itemId);
    if (!item) {
      return NextResponse.json({ error: "Cet article n'existe pas." }, { status: 404 });
    }

    const result = transaction(() => {
      const row = get<{ pokecoins: number; is_admin: number; settings: string }>(
        "SELECT pokecoins, is_admin, settings FROM users WHERE id = ?",
        user.id,
      );
      if (!row) throw new GameError("Joueur introuvable.", "NO_USER", 404);
      const unlimited = row.is_admin === 1;

      let settings: Record<string, unknown> = {};
      try {
        settings = JSON.parse(row.settings) as Record<string, unknown>;
      } catch {
        settings = {};
      }
      const current = readShopSettings(settings);
      const owned = current.unlocked.includes(item.id);

      if (parsed.data.action === "buy") {
        if (owned) throw new GameError("Vous possédez déjà cet article.", "ALREADY_OWNED", 409);
        if (!unlimited && row.pokecoins < item.price) {
          throw new GameError(
            `Il vous manque ${item.price - row.pokecoins} PokéCoins pour cet article.`,
            "NOT_ENOUGH_COINS",
            409,
          );
        }
        const unlocked = [...current.unlocked, item.id];
        const nextSettings = {
          ...settings,
          unlocked,
          ...(item.kind === "frame" ? { frame: item.id } : { title: item.id }),
        };
        if (unlimited) {
          run("UPDATE users SET settings = ? WHERE id = ?", JSON.stringify(nextSettings), user.id);
        } else {
          run(
            "UPDATE users SET pokecoins = pokecoins - ?, settings = ? WHERE id = ?",
            item.price,
            JSON.stringify(nextSettings),
            user.id,
          );
        }
        run(
          `INSERT INTO reward_history (user_id, kind, label, coins, xp, created_at)
           VALUES (?, 'shop', ?, ?, 0, ?)`,
          user.id,
          `Achat : ${item.name}`,
          unlimited ? 0 : -item.price,
          new Date().toISOString(),
        );
        return {
          action: "buy" as const,
          coins: unlimited ? row.pokecoins : row.pokecoins - item.price,
          frame: item.kind === "frame" ? item.id : current.frame,
          title: item.kind === "title" ? item.id : current.title,
          unlocked,
          message: `${item.name} acheté et équipé.`,
        };
      }

      if (!owned) {
        throw new GameError("Achetez cet article avant de l'équiper.", "NOT_OWNED", 403);
      }
      const nextSettings = {
        ...settings,
        ...(item.kind === "frame" ? { frame: item.id } : { title: item.id }),
      };
      run("UPDATE users SET settings = ? WHERE id = ?", JSON.stringify(nextSettings), user.id);
      return {
        action: "equip" as const,
        coins: row.pokecoins,
        frame: item.kind === "frame" ? item.id : current.frame,
        title: item.kind === "title" ? item.id : current.title,
        unlocked: current.unlocked,
        message: `${item.name} équipé.`,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}

export async function GET() {
  return NextResponse.json({ items: SHOP_ITEMS });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, findUserByUsername } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { apiError } from "@/lib/api";
import { GameError } from "@/lib/game/economy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  username: z.string().trim().min(3).max(20).optional(),
  avatar: z.string().min(1).max(12).optional(),
  favoriteCardId: z.string().min(1).max(120).nullable().optional(),
  settings: z
    .object({
      reduceMotion: z.boolean().optional(),
      sound: z.boolean().optional(),
      haptics: z.boolean().optional(),
      frame: z.string().max(60).nullable().optional(),
      title: z.string().max(60).nullable().optional(),
    })
    .optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }
    const data = parsed.data;

    if (data.username && data.username.toLowerCase() !== user.username.toLowerCase()) {
      const existing = findUserByUsername(data.username);
      if (existing && existing.id !== user.id) {
        throw new GameError("Ce nom de dresseur est déjà pris.", "USERNAME_TAKEN", 409);
      }
      if (!/^[\p{L}\p{N}_ -]+$/u.test(data.username)) {
        throw new GameError("Le nom contient des caractères non autorisés.", "BAD_USERNAME", 400);
      }
      run("UPDATE users SET username = ? WHERE id = ?", data.username, user.id);
    }

    if (data.avatar) {
      run("UPDATE users SET avatar = ? WHERE id = ?", data.avatar, user.id);
    }

    if (data.favoriteCardId !== undefined) {
      if (data.favoriteCardId) {
        const owned = get<{ card_id: string }>(
          "SELECT card_id FROM user_cards WHERE user_id = ? AND card_id = ?",
          user.id,
          data.favoriteCardId,
        );
        if (!owned) {
          throw new GameError(
            "Vous devez posséder cette carte pour la mettre en favori.",
            "NOT_OWNED",
            400,
          );
        }
      }
      run("UPDATE users SET favorite_card_id = ? WHERE id = ?", data.favoriteCardId, user.id);
    }

    if (data.settings) {
      const merged: Record<string, unknown> = { ...user.settings, ...data.settings };
      const unlocked = Array.isArray(merged.unlocked)
        ? (merged.unlocked as unknown[]).filter((value): value is string => typeof value === "string")
        : [];
      for (const key of ["frame", "title"] as const) {
        const value = merged[key];
        if (typeof value === "string" && !unlocked.includes(value)) {
          throw new GameError(
            "Cet élément n'est pas débloqué.",
            "NOT_OWNED",
            403,
          );
        }
      }
      run("UPDATE users SET settings = ? WHERE id = ?", JSON.stringify(merged), user.id);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

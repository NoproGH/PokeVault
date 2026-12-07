import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, registerUser } from "@/lib/auth";
import { GameError } from "@/lib/game/economy";

export const runtime = "nodejs";

const schema = z.object({
  username: z.string().trim().min(3).max(20),
  password: z.string().min(6).max(128),
  avatar: z.string().min(1).max(12).default("25"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vérifiez votre nom (3 à 20 caractères) et votre mot de passe (6 minimum)." },
        { status: 400 },
      );
    }
    const user = registerUser(parsed.data);
    await createSession(user.id);
    return NextResponse.json({
      user: { id: user.id, username: user.username, avatar: user.avatar },
    });
  } catch (error) {
    const message =
      error instanceof GameError || error instanceof Error
        ? error.message
        : "Inscription impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

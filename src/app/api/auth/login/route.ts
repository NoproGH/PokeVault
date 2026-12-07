import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, findUserByUsername, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  username: z.string().trim().min(1).max(40),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Identifiants invalides." }, { status: 400 });
    }
    const row = findUserByUsername(parsed.data.username);
    if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
      return NextResponse.json(
        { error: "Nom de dresseur ou mot de passe incorrect." },
        { status: 401 },
      );
    }
    await createSession(row.id);
    return NextResponse.json({ user: { id: row.id, username: row.username } });
  } catch {
    return NextResponse.json({ error: "Connexion impossible." }, { status: 500 });
  }
}

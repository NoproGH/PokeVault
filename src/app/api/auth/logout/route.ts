import { NextResponse } from "next/server";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth";
import { findUserById } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.endsWith("/demo")) {
    const demo = findUserById("usr_demo_pokevault");
    if (!demo) {
      return NextResponse.json({ error: "Compte de démonstration indisponible." }, { status: 404 });
    }
    await createSession(demo.id);
    return NextResponse.json({ user: { id: demo.id, username: demo.username } });
  }
  const user = await getCurrentUser();
  if (user) await destroySession();
  return NextResponse.json({ ok: true });
}

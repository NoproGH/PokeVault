import { NextResponse } from "next/server";
import { createSession, findUserById } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  const demo = findUserById("usr_demo_pokevault");
  if (!demo) {
    return NextResponse.json({ error: "Compte de démonstration indisponible." }, { status: 404 });
  }
  await createSession(demo.id);
  return NextResponse.json({ user: { id: demo.id, username: demo.username } });
}

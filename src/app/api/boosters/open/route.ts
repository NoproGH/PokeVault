import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { openBooster } from "@/lib/game/opening";
import { apiError } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  setId: z.string().min(1).max(60),
  requestId: z.string().min(8).max(80),
  quick: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });
    }
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }
    const result = openBooster({
      userId: user.id,
      setId: parsed.data.setId,
      requestId: parsed.data.requestId,
      quick: parsed.data.quick,
    });
    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}

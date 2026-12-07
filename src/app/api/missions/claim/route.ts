import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { claimMission, syncMissions } from "@/lib/game/missions";
import { apiError } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ missionId: z.string().min(1).max(80) });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Mission invalide." }, { status: 400 });
    }
    const result = claimMission(user.id, parsed.data.missionId);
    syncMissions(user.id);
    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}

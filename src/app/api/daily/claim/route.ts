import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { claimDaily, getDailyStatus } from "@/lib/game/economy";
import { syncMissions } from "@/lib/game/missions";
import { apiError } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    return NextResponse.json(getDailyStatus(user.id));
  } catch (error) {
    return apiError(error);
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const result = claimDaily(user.id);
    syncMissions(user.id);
    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}

import { NextResponse } from "next/server";
import { get } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Sonde de disponibilité : Railway (et tout uptime monitor) l'appelle avant de
 * router le trafic. On vérifie aussi que la base répond réellement.
 */
export async function GET() {
  try {
    const row = get<{ ok: number }>("SELECT 1 AS ok");
    if (!row || row.ok !== 1) throw new Error("Base injoignable");
    return NextResponse.json({
      status: "ok",
      database: "ok",
      uptime: Math.round(process.uptime()),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        database: "unavailable",
        message: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 503 },
    );
  }
}

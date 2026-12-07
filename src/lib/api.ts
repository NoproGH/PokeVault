import { NextResponse } from "next/server";
import { GameError } from "@/lib/game/economy";

export function apiError(error: unknown) {
  if (error instanceof GameError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    );
  }
  console.error("[pokevault]", error);
  return NextResponse.json(
    { error: "Une erreur est survenue. Réessayez dans un instant." },
    { status: 500 },
  );
}

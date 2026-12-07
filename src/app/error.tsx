"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[pokevault]", error);
  }, [error]);

  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#04060d",
          color: "#e2e8f0",
          fontFamily: "system-ui, sans-serif",
          padding: 24,
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div style={{ display: "grid", placeItems: "center", marginBottom: 16 }}>
            <AlertTriangle size={40} color="#fb7185" />
          </div>
          <h1 style={{ fontSize: 24, margin: "0 0 8px" }}>Une erreur est survenue</h1>
          <p style={{ fontSize: 14, color: "#94a3b8", margin: "0 0 20px" }}>
            Rechargez la page pour revenir au vault. Vos données sont conservées.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,.15)",
              background: "rgba(255,255,255,.06)",
              color: "#fff",
              padding: "10px 20px",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={15} /> Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}

"use client";

import { useEffect } from "react";

/**
 * Enregistre le service worker en production uniquement (pas de bruit en dev).
 * Nécessaire pour que Chrome/Android propose l'installation de la PWA.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // L'échec d'enregistrement ne doit jamais gêner le jeu.
      });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}

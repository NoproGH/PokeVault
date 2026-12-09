/*
 * Service worker minimaliste pour PokéVault.
 *
 * L'application est entièrement dynamique (données de collection, sessions) :
 * aucun cache hors-ligne n'est fait pour éviter de servir des pages périmées.
 * Ce fichier existe surtout pour rendre l'application installable (PWA) sur
 * Android et iOS, et pour prendre la main rapidement sur les anciens workers.
 */
const VERSION = "pokevault-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

// Réseau uniquement : on ne met rien en cache.
self.addEventListener("fetch", () => {});

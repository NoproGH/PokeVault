import type { MetadataRoute } from "next";

/**
 * Manifeste PWA : permet d'installer PokéVault sur l'écran d'accueil Android
 * (et iOS via « Sur l'écran d'accueil »), en plein écran sans barre d'adresse.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PokéVault — Collection & Boosters Pokémon",
    short_name: "PokéVault",
    description:
      "Ouvrez des boosters, découvrez des cartes holographiques et complétez votre Pokédex.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#04060d",
    theme_color: "#04060d",
    categories: ["games", "entertainment"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

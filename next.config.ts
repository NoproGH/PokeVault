import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Le badge flottant de Next.js (mode dev) recouvre la barre de navigation
  // mobile en bas à droite : on le masque, les erreurs restent dans le terminal.
  devIndicators: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com" },
    ],
  },
  outputFileTracingIncludes: {
    "/**": ["./data/schema.sql"],
  },
  // En-têtes de base pour un site public. Pas de CSP stricte ici : l'app charge
  // les artworks depuis raw.githubusercontent.com et utilise des styles inline.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

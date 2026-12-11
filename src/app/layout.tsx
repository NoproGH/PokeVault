import type { Metadata, Viewport } from "next";
import { Outfit, Sora } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { ServiceWorkerRegister } from "@/components/ui/ServiceWorkerRegister";
import { HapticFeedback } from "@/components/ui/HapticFeedback";
import { getCurrentUser } from "@/lib/auth";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "PokéVault — Collection & Boosters Pokémon",
    template: "%s · PokéVault",
  },
  description:
    "Ouvrez des boosters, découvrez des cartes holographiques et complétez votre Pokédex dans une expérience de collection premium.",
  applicationName: "PokéVault",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "PokéVault" },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      {
        url:
          "data:image/svg+xml," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#080b16"/><circle cx="32" cy="32" r="20" fill="none" stroke="url(#g)" stroke-width="4"/><path d="M12 32h14M38 32h14" stroke="url(#g)" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="none" stroke="url(#g)" stroke-width="4"/><circle cx="32" cy="32" r="3" fill="url(#g)"/></svg>`,
          ),
        type: "image/svg+xml",
      },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#04060d",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const reduceMotion = Boolean(user?.settings?.reduceMotion);

  return (
    <html
      lang="fr"
      className={`${sora.variable} ${outfit.variable} ${reduceMotion ? "pv-reduce-motion" : ""}`}
    >
      <body className="font-sans antialiased">
        <div className="pv-ambient" aria-hidden>
          <div className="pv-orb pv-orb-violet" />
          <div className="pv-orb pv-orb-cyan" />
          <div className="pv-orb pv-orb-rose" />
        </div>
        <div className="pv-grid-lines" aria-hidden />
        <ToastProvider>{children}</ToastProvider>
        <HapticFeedback />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

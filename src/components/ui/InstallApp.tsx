"use client";

import { useEffect, useState } from "react";
import { Check, Download, Loader2, Smartphone } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Installation de la PWA.
 *
 * Chrome/Android déclenche normalement une WebAPK via `beforeinstallprompt`.
 * Quand le téléphone refuse la création de l'application (pas de services
 * Google, installation déjà en cours, stockage plein…), Android affiche un
 * sec message « Impossible d'installer cette application ». On propose donc un
 * repli explicite vers l'ajout d'un raccourci à l'écran d'accueil, qui lui
 * fonctionne partout.
 */
export function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setHint(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (busy) return;
    if (!promptEvent) {
      setHint(
        "Menu du navigateur → « Ajouter à l’écran d’accueil ». L’application s’ouvrira ensuite en plein écran.",
      );
      return;
    }
    setBusy(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setHint(null);
      } else {
        setHint(
          "Installation annulée. Vous pouvez réessayer via le menu du navigateur → « Ajouter à l’écran d’accueil ».",
        );
      }
    } catch {
      setHint(
        "Le téléphone a refusé l’installation. Utilisez le menu du navigateur → « Ajouter à l’écran d’accueil ».",
      );
    } finally {
      setBusy(false);
      setPromptEvent(null);
    }
  }

  return (
    <section className="pv-glass rounded-3xl p-5">
      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
        <Smartphone size={13} /> Application mobile
      </p>

      {installed ? (
        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-200">
          <Check size={14} /> PokéVault est installé sur cet appareil.
        </p>
      ) : (
        <>
          <p className="mt-2 text-[11px] leading-relaxed text-mist-400">
            Installez PokéVault pour l’ouvrir en plein écran, sans barre d’adresse, et
            garder vos parties à portée de pouce.
          </p>
          <button
            type="button"
            onClick={install}
            disabled={busy}
            className="pv-btn pv-btn-primary mt-3 h-10 w-full text-xs disabled:opacity-60"
          >
            {busy ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Installer l’application
          </button>
        </>
      )}

      {hint ? (
        <p className="mt-2 text-[10px] leading-relaxed text-amber-200/90">{hint}</p>
      ) : null}
    </section>
  );
}

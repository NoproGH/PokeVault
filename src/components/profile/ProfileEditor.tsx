"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Check,
  Loader2,
  LogOut,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { AVATAR_CHOICES, avatarSprite, cn } from "@/lib/ui";
import { formatCoins } from "@/lib/coins";
import { applyReducedMotion } from "@/lib/motion";
import { applyHapticsPreference, testHaptic } from "@/lib/haptics";
import { SHOP_ITEMS, frameClass, titleLabel } from "@/lib/shop";
import { useToast } from "@/components/ui/Toast";

type ProfileSettings = {
  reduceMotion: boolean;
  sound: boolean;
  haptics: boolean;
  frame: string | null;
  title: string | null;
};

export function ProfileEditor({
  initial,
  unlocked,
}: {
  initial: {
    username: string;
    avatar: string;
    settings: ProfileSettings;
    coins: number;
  };
  unlocked: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = useState(initial.username);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [frame, setFrame] = useState<string | null>(initial.settings.frame);
  const [title, setTitle] = useState<string | null>(initial.settings.title);
  const [reduceMotion, setReduceMotion] = useState(initial.settings.reduceMotion);
  const [sound, setSound] = useState(initial.settings.sound);
  const [haptics, setHaptics] = useState(initial.settings.haptics);
  const [busy, setBusy] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    applyReducedMotion(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("pv_sound", sound ? "1" : "0");
  }, [sound]);

  useEffect(() => {
    applyHapticsPreference(haptics);
  }, [haptics]);

  const frames = SHOP_ITEMS.filter((item) => item.kind === "frame" && unlocked.includes(item.id));
  const titles = SHOP_ITEMS.filter((item) => item.kind === "title" && unlocked.includes(item.id));

  const dirty =
    username.trim() !== initial.username ||
    avatar !== initial.avatar ||
    frame !== initial.settings.frame ||
    title !== initial.settings.title ||
    reduceMotion !== initial.settings.reduceMotion ||
    sound !== initial.settings.sound ||
    haptics !== initial.settings.haptics;

  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          avatar,
          settings: { reduceMotion, sound, haptics, frame, title },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Enregistrement impossible.");
      toast("Profil mis à jour", "reward", "Vos préférences ont bien été enregistrées.");
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Erreur inattendue.", "error");
    } finally {
      setBusy(false);
    }
  }

  function testVibrations() {
    const result = testHaptic();
    if (!result.supported) {
      toast(
        "Ce navigateur ne gère pas les vibrations",
        "error",
        "Safari sur iPhone ne l'implémente pas. Sur Android, utilisez Chrome ou Samsung Internet.",
      );
      return;
    }
    if (!result.sent) {
      toast(
        "Vibration refusée par le téléphone",
        "error",
        "Touchez d'abord la page puis réessayez. Vérifiez aussi le mode silencieux et « Ne pas déranger ».",
      );
      return;
    }
    toast(
      "Vibration envoyée",
      "success",
      "Android ne vibre que si le téléphone est en mode vibreur ou sonnerie : en silencieux, la vibration web est coupée par le système.",
    );
  }

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/connexion");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <section className="pv-glass rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <Palette size={16} className="text-violet-300" />
          <h2 className="font-display text-base font-bold text-white">Personnalisation</h2>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
              Nom de dresseur
            </label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              maxLength={20}
              className="pv-input h-11 text-sm"
              placeholder="Votre nom"
            />
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
              Avatar
            </p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_CHOICES.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAvatar(String(id))}
                  className={cn(
                    "relative grid size-12 place-items-center rounded-2xl border transition",
                    avatar === String(id)
                      ? "border-violet-300/70 bg-violet-400/15 shadow-[0_0_18px_-4px_rgba(139,92,246,.9)]"
                      : "border-white/10 bg-white/[0.04] hover:border-white/25",
                  )}
                  aria-pressed={avatar === String(id)}
                  aria-label={`Avatar ${id}`}
                >
                  <img src={avatarSprite(id)} alt="" className="size-10 object-contain" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
                Cadre d&apos;avatar
              </p>
              <button
                type="button"
                onClick={() => setFrame(null)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                  frame === null ? "bg-white/10 text-white" : "text-mist-500 hover:text-white",
                )}
                title="Retirer le cadre"
              >
                {frame === null ? "Aucun" : "Retirer"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {frames.length > 0 ? (
                frames.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFrame(item.id)}
                    className={cn(
                      "relative grid size-14 place-items-center overflow-hidden rounded-full border border-white/15 bg-vault-950 transition",
                      frameClass(item.id),
                      frame === item.id && "ring-2 ring-violet-300/70 ring-offset-2 ring-offset-vault-900",
                    )}
                    aria-pressed={frame === item.id}
                    aria-label={item.name}
                  >
                    <img src={avatarSprite(avatar)} alt="" className="size-full object-contain p-1" />
                  </button>
                ))
              ) : (
                <p className="text-[11px] text-mist-500">
                  Achetez des cadres dans la boutique pour les afficher ici.
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist-500">
                Titre
              </p>
              <button
                type="button"
                onClick={() => setTitle(null)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                  title === null ? "bg-white/10 text-white" : "text-mist-500 hover:text-white",
                )}
                title="Retirer le titre"
              >
                {title === null ? "Aucun" : "Retirer"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {titles.length > 0 ? (
                titles.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTitle(item.id)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                      title === item.id
                        ? "border-amber-300/50 bg-amber-400/15 text-amber-100"
                        : "border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-white",
                    )}
                    aria-pressed={title === item.id}
                  >
                    {titleLabel(item.id)}
                  </button>
                ))
              ) : (
                <p className="text-[11px] text-mist-500">
                  Achetez des titres dans la boutique pour les afficher ici.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setReduceMotion((value) => !value)}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition",
                reduceMotion
                  ? "border-cyan-300/40 bg-cyan-400/10"
                  : "border-white/[0.07] bg-white/[0.025] hover:border-white/15",
              )}
              aria-pressed={reduceMotion}
            >
              <Zap size={16} className={reduceMotion ? "text-cyan-300" : "text-mist-500"} />
              <span className="flex-1">
                <span className="block text-xs font-semibold text-white">Réduire les animations</span>
                <span className="mt-0.5 block text-[10px] text-mist-500">
                  Pour un confort visuel maximal
                </span>
              </span>
              {reduceMotion ? <Check size={14} className="text-cyan-300" /> : null}
            </button>
            <button
              type="button"
              onClick={() => setSound((value) => !value)}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition",
                sound
                  ? "border-violet-300/40 bg-violet-400/10"
                  : "border-white/[0.07] bg-white/[0.025] hover:border-white/15",
              )}
              aria-pressed={sound}
            >
              {sound ? (
                <Volume2 size={16} className="text-violet-300" />
              ) : (
                <VolumeX size={16} className="text-mist-500" />
              )}
              <span className="flex-1">
                <span className="block text-xs font-semibold text-white">Sons d&apos;ouverture</span>
                <span className="mt-0.5 block text-[10px] text-mist-500">
                  Effets discrets lors des révélations
                </span>
              </span>
              {sound ? <Check size={14} className="text-violet-300" /> : null}
            </button>
            <button
              type="button"
              onClick={() => setHaptics((value) => !value)}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition",
                haptics
                  ? "border-emerald-300/40 bg-emerald-400/10"
                  : "border-white/[0.07] bg-white/[0.025] hover:border-white/15",
              )}
              aria-pressed={haptics}
            >
              {haptics ? (
                <Vibrate size={16} className="text-emerald-300" />
              ) : (
                <VibrateOff size={16} className="text-mist-500" />
              )}
              <span className="flex-1">
                <span className="block text-xs font-semibold text-white">Vibrations</span>
                <span className="mt-0.5 block text-[10px] text-mist-500">
                  Retour haptique (mode vibreur requis)
                </span>
              </span>
              {haptics ? <Check size={14} className="text-emerald-300" /> : null}
            </button>
          </div>

          <button
            type="button"
            onClick={testVibrations}
            className="pv-btn pv-btn-ghost h-9 w-full text-[11px] sm:w-auto sm:px-4"
          >
            <Vibrate size={13} /> Tester les vibrations
          </button>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={save}
              disabled={busy || !dirty}
              className="pv-btn pv-btn-primary h-11 px-5 text-sm disabled:opacity-50"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Enregistrer
            </button>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="pv-btn pv-btn-ghost h-11 px-4 text-sm text-rose-200"
            >
              {loggingOut ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />}
              Se déconnecter
            </button>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-mist-500">
              <ShieldCheck size={12} /> Solde : {formatCoins(initial.coins)} PokéCoins
            </span>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11px] text-mist-500">
        <Sparkles size={14} className="mt-0.5 shrink-0 text-amber-300" />
        Les cosmétiques achetés sont définitifs. Vous pouvez changer de cadre ou de titre à tout
        moment sans dépenser à nouveau.
      </div>
    </div>
  );
}

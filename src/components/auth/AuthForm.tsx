"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { AVATAR_CHOICES, avatarSprite, cn } from "@/lib/ui";

type Mode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("25");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { username, password } : { username, password, avatar },
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action impossible.");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setBusy(false);
    }
  }

  async function demo() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) throw new Error("Compte de démonstration indisponible.");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setBusy(false);
    }
  }

  return (
    <div className="pv-glass relative w-full overflow-hidden rounded-[2rem] p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-violet-500/25 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-vault-950/60 p-1">
          {(
            [
              ["register", "Créer un compte"],
              ["login", "Se connecter"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setMode(value);
                setError(null);
              }}
              className={cn(
                "flex-1 rounded-full px-4 py-2 text-sm font-semibold transition",
                mode === value
                  ? "bg-gradient-to-r from-violet-500/80 to-cyan-400/70 text-vault-950 shadow-[0_4px_20px_-6px_rgba(139,92,246,.9)]"
                  : "text-mist-400 hover:text-white",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-display text-2xl font-bold text-white">
          {mode === "register" ? "Commencez votre collection" : "Bon retour, dresseur"}
        </h2>
        <p className="mt-1.5 text-sm text-mist-400">
          {mode === "register"
            ? "800 PokéCoins offerts pour vos premiers boosters."
            : "Retrouvez vos cartes, votre Pokédex et votre progression."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "register" ? (
            <div>
              <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-mist-500">
                Votre avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_CHOICES.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAvatar(String(id))}
                    className={cn(
                      "relative grid size-11 place-items-center rounded-2xl border transition",
                      avatar === String(id)
                        ? "border-violet-300/70 bg-gradient-to-br from-violet-500/30 to-cyan-400/20 shadow-[0_0_18px_-4px_rgba(139,92,246,.9)]"
                        : "border-white/10 bg-white/[0.04] hover:border-white/25",
                    )}
                    aria-label={`Avatar ${id}`}
                    aria-pressed={avatar === String(id)}
                  >
                    <img
                      src={avatarSprite(id)}
                      alt=""
                      className="size-9 object-contain"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-mist-500"
            >
              Nom de dresseur
            </label>
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="pv-input"
              placeholder="Ex. Sacha"
              autoComplete="username"
              maxLength={20}
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-mist-500"
            >
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pv-input pv-input-action pr-11"
                placeholder={mode === "register" ? "6 caractères minimum" : "Votre mot de passe"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "register" ? 6 : undefined}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mist-500 transition hover:text-white"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="pv-btn pv-btn-primary h-12 w-full text-sm"
          >
            {busy ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <>
                {mode === "register" ? "Ouvrir mon premier booster" : "Entrer dans le vault"}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="pv-hairline flex-1" />
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">ou</span>
          <span className="pv-hairline flex-1" />
        </div>

        <button
          type="button"
          onClick={demo}
          disabled={busy}
          className="pv-btn pv-btn-ghost h-11 w-full text-sm"
        >
          <Sparkles size={15} className="text-amber-300" />
          Découvrir avec le compte démo
        </button>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-mist-500">
          <ShieldCheck size={12} />
          Monnaie virtuelle uniquement · aucun achat réel
        </p>
      </div>
    </div>
  );
}

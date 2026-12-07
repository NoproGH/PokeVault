"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, Sparkles, TriangleAlert, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/ui";

type ToastVariant = "success" | "error" | "info" | "reward";

type ToastItem = {
  id: number;
  message: string;
  variant: ToastVariant;
  detail?: string;
};

type ToastApi = {
  toast: (message: string, variant?: ToastVariant, detail?: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { toast: () => undefined };
  }
  return ctx;
}

const ICONS = {
  success: CheckCircle2,
  error: TriangleAlert,
  info: Info,
  reward: Sparkles,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback(
    (message: string, variant: ToastVariant = "info", detail?: string) => {
      const id = Date.now() + Math.random();
      setItems((current) => [...current.slice(-2), { id, message, variant, detail }]);
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const api = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 lg:bottom-8">
        <AnimatePresence>
          {items.map((item) => {
            const Icon = ICONS[item.variant];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className={cn(
                  "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl",
                  item.variant === "success" &&
                    "border-emerald-400/30 bg-emerald-950/80 text-emerald-50",
                  item.variant === "error" && "border-rose-400/30 bg-rose-950/85 text-rose-50",
                  item.variant === "info" && "border-white/15 bg-vault-800/90 text-mist-100",
                  item.variant === "reward" && "border-amber-300/40 bg-amber-950/85 text-amber-50",
                )}
              >
                <Icon size={18} className="mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold leading-snug">{item.message}</p>
                  {item.detail ? (
                    <p className="mt-0.5 text-xs opacity-75">{item.detail}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label="Fermer"
                  onClick={() => setItems((current) => current.filter((i) => i.id !== item.id))}
                  className="rounded-full p-1 opacity-60 transition hover:bg-white/10 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

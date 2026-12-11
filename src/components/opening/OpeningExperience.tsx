"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { PityConfig } from "@/lib/types";
import type { SetSummary } from "@/lib/queries";
import { RARITY_META, getBestCard } from "@/lib/ui";
import { useToast } from "@/components/ui/Toast";
import { BoosterSelection } from "./BoosterSelection";
import { BoosterManipulation } from "./BoosterManipulation";
import { BoosterTearInteraction } from "./BoosterTearInteraction";
import { CardStack } from "./CardStack";
import { CardReveal } from "./CardReveal";
import { CollectionTransfer } from "./CollectionTransfer";
import { OpeningSummary } from "./OpeningSummary";
import { OpeningLoader } from "./OpeningLoader";
import { OpeningToolbar } from "./OpeningToolbar";
import { toneForRarity, useOpeningAudio } from "./useOpeningAudio";
import { useOpeningPreferences } from "./useOpeningPreferences";
import { usePackOpener } from "./usePackOpener";
import { initialOpeningState, openingReducer, type Orientation } from "./openingMachine";
import { haptic, HAPTIC } from "@/lib/haptics";

function vibrate(pattern: number | number[]) {
  haptic(pattern);
}

/**
 * Orchestrateur de la cérémonie d'ouverture. Le serveur tire et enregistre les
 * cartes au moment de la déchirure ; l'interface ne fait ensuite que présenter
 * un résultat immuable. Toutes les transitions passent par une machine à états.
 */
export function OpeningExperience({
  set,
  sets,
  pity,
  coins,
}: {
  set: SetSummary;
  sets: SetSummary[];
  pity: PityConfig;
  coins: number;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { quick, soundOn, reducedMotion, toggleQuick, toggleSound, toggleMotion } =
    useOpeningPreferences();

  const [state, dispatch] = useReducer(openingReducer, set.id, initialOpeningState);
  const { result, busy, error, openPack, clear } = usePackOpener(set.id);
  const [flash, setFlash] = useState(false);
  const [wallet, setWallet] = useState(coins);

  const flashTimer = useRef<number | null>(null);
  const playTone = useOpeningAudio(soundOn);

  const activeIndex = Math.max(
    0,
    sets.findIndex((item) => item.id === state.selectedSetId),
  );
  const currentCard = state.cards[state.index] ?? null;
  const revealedCount = state.revealed.filter(Boolean).length;
  const isLast = state.index >= state.cards.length - 1;

  useEffect(() => {
    setWallet(coins);
  }, [coins]);

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const showFlash = useCallback(() => {
    setFlash(true);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 560);
  }, []);

  const runOpenPack = useCallback(
    async (modeQuick: boolean) => {
      playTone("open");
      const outcome = await openPack(modeQuick, reducedMotion);
      if (!outcome.ok) {
        if ("duplicate" in outcome) return;
        if (outcome.error) toast(outcome.error, "error");
        dispatch({ type: "OPEN_FAILED", quick: modeQuick });
        return;
      }

      const opening = outcome.result;
      setWallet(opening.coins);
      showFlash();
      dispatch({ type: "OPENED", cards: opening.cards, quick: modeQuick });
      if (modeQuick) {
        const best = getBestCard(opening.cards);
        if (best) playTone(toneForRarity(best.rarity));
      }
      router.refresh();
    },
    [openPack, playTone, reducedMotion, router, showFlash, toast],
  );

  function handleStart() {
    if (busy) return;
    if (wallet < set.price) {
      toast("Solde insuffisant pour ouvrir ce booster.", "error");
      return;
    }
    if (quick) {
      dispatch({ type: "START_QUICK" });
      void runOpenPack(true);
    } else {
      dispatch({ type: "START_MANIPULATION" });
      playTone("flip");
    }
  }

  function handleTearComplete() {
    vibrate(HAPTIC.tap);
    dispatch({ type: "TEAR_COMPLETE" });
    void runOpenPack(false);
  }

  function handleTearPull() {
    playTone("tear");
    // La vibration de découpe est gérée au fil du geste dans
    // BoosterTearInteraction : inutile d'ajouter une impulsion ici.
  }

  const handleExtractionDone = useCallback(() => {
    dispatch({ type: "EXTRACTION_DONE" });
    playTone("open");
    vibrate(HAPTIC.tap);
  }, [playTone]);

  function handleReveal() {
    if (state.phase !== "reveal" || !currentCard) return;
    dispatch({ type: "REVEAL_CARD" });
    const order = RARITY_META[currentCard.rarity].order;
    playTone(toneForRarity(currentCard.rarity));
    if (order >= 6) vibrate(HAPTIC.revealMythic);
    else if (order >= 4) vibrate(HAPTIC.revealRare);
    else if (order >= 3) vibrate(HAPTIC.reveal);
    else vibrate(HAPTIC.tick);
  }

  function handleNext() {
    if (state.phase !== "interaction") return;
    dispatch({ type: "NEXT_CARD" });
    if (isLast) {
      playTone("collect");
      vibrate(HAPTIC.reward);
    } else {
      playTone("flip");
      vibrate(HAPTIC.tick);
    }
  }

  function handleRevealAll() {
    if (state.phase !== "reveal" && state.phase !== "interaction") return;
    if (state.cards.length === 0) return;
    const best = getBestCard(state.cards);
    dispatch({ type: "REVEAL_ALL" });
    if (best) playTone(toneForRarity(best.rarity));
    vibrate(HAPTIC.reward);
  }

  const handleTransferDone = useCallback(() => {
    dispatch({ type: "TRANSFER_DONE" });
    toast("Vos cartes ont rejoint la collection.", "success");
  }, [toast]);

  const handleNavigate = useCallback(
    (setId: string) => {
      router.push(`/ouvrir/${setId}`);
    },
    [router],
  );

  function reset() {
    clear();
    dispatch({ type: "RESET" });
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  function handleOrientation(value: Orientation) {
    dispatch({ type: "SET_ORIENTATION", orientation: value });
    playTone("flip");
  }

  return (
    <div className="relative">
      <AnimatePresence>
        {flash ? (
          <motion.div
            key="flash"
            className="pv-flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>

      <OpeningToolbar
        quick={quick}
        soundOn={soundOn}
        reducedMotion={reducedMotion}
        onToggleQuick={toggleQuick}
        onToggleSound={toggleSound}
        onToggleMotion={toggleMotion}
      />

      {state.phase === "selection" ? (
        <BoosterSelection
          sets={sets}
          currentSetId={set.id}
          activeIndex={activeIndex}
          onSelect={(index) =>
            dispatch({ type: "SELECT_SET", setId: sets[index]?.id ?? set.id })
          }
          pity={pity}
          coins={wallet}
          quick={quick}
          busy={busy}
          error={error}
          reduced={reducedMotion}
          onStart={handleStart}
          onNavigate={handleNavigate}
        />
      ) : null}

      {state.phase === "manipulation" ? (
        <BoosterManipulation
          set={set}
          orientation={state.orientation}
          onOrientation={handleOrientation}
          onContinue={() => {
            dispatch({ type: "START_TEAR" });
            playTone("flip");
          }}
          reduced={reducedMotion}
        />
      ) : null}

      {state.phase === "tearing" ? (
        <BoosterTearInteraction
          set={set}
          orientation={state.orientation}
          onComplete={handleTearComplete}
          onPull={handleTearPull}
          reduced={reducedMotion}
        />
      ) : null}

      {state.phase === "opening" ? (
        <OpeningLoader set={set} orientation={state.orientation} reduced={reducedMotion} />
      ) : null}

      {state.phase === "extraction" ? (
        <section className="pv-open-stage pv-extraction-stage">
          <div className="pointer-events-none absolute inset-0 pv-rays opacity-12" />
          <CardStack
            set={set}
            orientation={state.orientation}
            count={state.cards.length}
            onDone={handleExtractionDone}
            reduced={reducedMotion}
          />
        </section>
      ) : null}

      {(state.phase === "reveal" || state.phase === "interaction") && currentCard ? (
        <section className="pv-open-stage pv-reveal-stage">
          <div className="pointer-events-none absolute inset-0 pv-rays opacity-10" />
          <div
            className="pointer-events-none absolute inset-0 opacity-45 transition-colors duration-500"
            style={{
              background: `radial-gradient(55% 50% at 50% 46%, ${RARITY_META[currentCard.rarity].color}28, transparent 72%)`,
            }}
          />

          <div className="relative z-10 flex w-full items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase tracking-[0.24em] text-violet-300/80">
                {set.name}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-white sm:text-2xl">
                Révélez vos cartes
              </h2>
            </div>
            <button
              type="button"
              onClick={handleRevealAll}
              disabled={revealedCount === state.cards.length}
              className="pv-btn pv-btn-ghost h-8 shrink-0 px-3 text-[11px] disabled:opacity-40"
            >
              <Sparkles size={12} /> Tout révéler
            </button>
          </div>

          <div className="relative z-10 flex w-full flex-1 items-center justify-center py-1">
            <CardReveal
              key={`${currentCard.id}-${state.index}`}
              card={currentCard}
              index={state.index}
              total={state.cards.length}
              code={set.code}
              revealed={Boolean(state.revealed[state.index])}
              onReveal={handleReveal}
              onNext={handleNext}
              isLast={isLast}
              reduced={reducedMotion}
            />
          </div>
        </section>
      ) : null}

      {state.phase === "transfer" ? (
        <CollectionTransfer
          cards={state.cards}
          onDone={handleTransferDone}
          reduced={reducedMotion}
        />
      ) : null}

      {state.phase === "summary" && result ? (
        <OpeningSummary
          set={set}
          result={result}
          pity={pity}
          busy={busy}
          onOpenAgain={reset}
        />
      ) : null}
    </div>
  );
}

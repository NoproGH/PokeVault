import type { OpeningCard } from "@/lib/types";

/**
 * Machine à états explicite de la cérémonie d'ouverture.
 *
 * Le serveur tire et enregistre les cartes AVANT toute animation. La machine ne
 * fait que présenter un résultat déjà figé : aucun chemin de l'interface ne peut
 * modifier les récompenses. L'orientation choisie (face / dos) inverse
 * uniquement l'ordre de révélation des cartes.
 */
export type OpeningPhase =
  | "selection"
  | "manipulation"
  | "tearing"
  | "opening"
  | "extraction"
  | "reveal"
  | "interaction"
  | "transfer"
  | "summary";

export type Orientation = "front" | "back";

export type OpeningState = {
  phase: OpeningPhase;
  selectedSetId: string;
  orientation: Orientation;
  cards: OpeningCard[];
  index: number;
  revealed: boolean[];
  quickFinish: boolean;
};

export type OpeningAction =
  | { type: "SELECT_SET"; setId: string }
  | { type: "START_MANIPULATION" }
  | { type: "SET_ORIENTATION"; orientation: Orientation }
  | { type: "START_TEAR" }
  | { type: "TEAR_COMPLETE" }
  | { type: "START_QUICK" }
  | { type: "OPENED"; cards: OpeningCard[]; quick: boolean }
  | { type: "OPEN_FAILED"; quick: boolean }
  | { type: "EXTRACTION_DONE" }
  | { type: "REVEAL_CARD" }
  | { type: "NEXT_CARD" }
  | { type: "REVEAL_ALL" }
  | { type: "TRANSFER_DONE" }
  | { type: "RESET" };

export function initialOpeningState(setId: string): OpeningState {
  return {
    phase: "selection",
    selectedSetId: setId,
    orientation: "front",
    cards: [],
    index: 0,
    revealed: [],
    quickFinish: false,
  };
}

export function orderedCards(cards: OpeningCard[], orientation: Orientation): OpeningCard[] {
  return orientation === "back" ? [...cards].reverse() : [...cards];
}

export function openingReducer(state: OpeningState, action: OpeningAction): OpeningState {
  switch (action.type) {
    case "SELECT_SET":
      if (state.phase !== "selection") return state;
      return { ...state, selectedSetId: action.setId, orientation: "front" };

    case "START_MANIPULATION":
      if (state.phase !== "selection") return state;
      return { ...state, phase: "manipulation" };

    case "SET_ORIENTATION":
      if (state.phase !== "manipulation") return state;
      if (state.orientation === action.orientation) return state;
      return { ...state, orientation: action.orientation };

    case "START_TEAR":
      if (state.phase !== "manipulation") return state;
      return { ...state, phase: "tearing" };

    case "TEAR_COMPLETE":
      if (state.phase !== "tearing") return state;
      return { ...state, phase: "opening" };

    case "START_QUICK":
      if (state.phase !== "selection") return state;
      return { ...state, phase: "opening" };

    case "OPENED": {
      if (state.phase !== "opening") return state;
      const cards = orderedCards(action.cards, state.orientation);
      return {
        ...state,
        cards,
        index: 0,
        revealed: cards.map(() => false),
        quickFinish: action.quick,
        phase: action.quick ? "summary" : "extraction",
      };
    }

    case "OPEN_FAILED":
      if (state.phase !== "opening") return state;
      return { ...state, phase: action.quick ? "selection" : "manipulation" };

    case "EXTRACTION_DONE":
      if (state.phase !== "extraction") return state;
      return { ...state, phase: state.cards.length > 0 ? "reveal" : "transfer" };

    case "REVEAL_CARD": {
      if (state.phase !== "reveal") return state;
      if (!state.cards[state.index] || state.revealed[state.index]) return state;
      const revealed = state.revealed.map((value, i) => (i === state.index ? true : value));
      return { ...state, revealed, phase: "interaction" };
    }

    case "NEXT_CARD": {
      if (state.phase !== "interaction") return state;
      if (state.index >= state.cards.length - 1) {
        return { ...state, phase: "transfer" };
      }
      return { ...state, index: state.index + 1, phase: "reveal" };
    }

    case "REVEAL_ALL": {
      if (state.phase !== "reveal" && state.phase !== "interaction") return state;
      return {
        ...state,
        revealed: state.cards.map(() => true),
        index: Math.max(0, state.cards.length - 1),
        phase: "transfer",
      };
    }

    case "TRANSFER_DONE":
      if (state.phase !== "transfer") return state;
      return { ...state, phase: "summary" };

    case "RESET":
      return {
        ...initialOpeningState(state.selectedSetId),
      };

    default:
      return state;
  }
}

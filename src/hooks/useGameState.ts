"use client";

import { useReducer, useEffect, useCallback } from "react";
import { GameState, GameAction, GameHistoryEntry } from "@/lib/types";
import { GAME_CONFIG, MULTIPLIERS, STORAGE_KEYS } from "@/lib/constants";
import { RiskLevel } from "@/lib/constants";

const initialState: GameState = {
  balance: GAME_CONFIG.INITIAL_BALANCE,
  currentBet: GAME_CONFIG.BET_OPTIONS[0],
  riskLevel: 'medium',
  isDropping: false,
  lastResult: null,
  history: [],
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_BET":
      return {
        ...state,
        currentBet: action.amount,
      };

    case "SET_RISK_LEVEL":
      return {
        ...state,
        riskLevel: action.level,
      };

    case "DROP_CHIP":
      if (state.balance < state.currentBet || state.isDropping) {
        return state;
      }
      return {
        ...state,
        balance: state.balance - state.currentBet,
        isDropping: true,
        lastResult: null,
      };

    case "CHIP_LANDED": {
      const winAmount = state.currentBet * action.multiplier;
      const newEntry: GameHistoryEntry = {
        id: crypto.randomUUID(),
        bet: state.currentBet,
        multiplier: action.multiplier,
        winAmount,
        timestamp: Date.now(),
        slotIndex: action.slotIndex,
      };

      const newHistory = [newEntry, ...state.history].slice(
        0,
        GAME_CONFIG.MAX_HISTORY
      );

      return {
        ...state,
        balance: state.balance + winAmount,
        isDropping: false,
        lastResult: {
          multiplier: action.multiplier,
          winAmount,
          slotIndex: action.slotIndex,
        },
        history: newHistory,
      };
    }

    case "RESET_GAME":
      return {
        ...initialState,
        history: [],
      };

    case "LOAD_STATE":
      return {
        ...state,
        ...action.state,
      };

    default:
      return state;
  }
}

export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Load state from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedBalance = localStorage.getItem(STORAGE_KEYS.BALANCE);
        const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
        const savedRiskLevel = localStorage.getItem(STORAGE_KEYS.RISK_LEVEL);

        const loadedState: Partial<GameState> = {};

        if (savedBalance) {
          loadedState.balance = parseFloat(savedBalance);
        }

        if (savedHistory) {
          loadedState.history = JSON.parse(savedHistory);
        }

        if (savedRiskLevel && ['low', 'medium', 'high'].includes(savedRiskLevel)) {
          loadedState.riskLevel = savedRiskLevel as RiskLevel;
        }

        if (Object.keys(loadedState).length > 0) {
          dispatch({ type: "LOAD_STATE", state: loadedState });
        }
      } catch (error) {
        console.error("Error loading game state:", error);
      }
    }
  }, []);

  // Save state to localStorage when it changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEYS.BALANCE, state.balance.toString());
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
        localStorage.setItem(STORAGE_KEYS.LAST_PLAYED, new Date().toISOString());
        localStorage.setItem(STORAGE_KEYS.RISK_LEVEL, state.riskLevel);
      } catch (error) {
        console.error("Error saving game state:", error);
      }
    }
  }, [state.balance, state.history, state.riskLevel]);

  const setBet = useCallback((amount: number) => {
    dispatch({ type: "SET_BET", amount });
  }, []);

  const setRiskLevel = useCallback((level: RiskLevel) => {
    dispatch({ type: "SET_RISK_LEVEL", level });
  }, []);

  const dropChip = useCallback(() => {
    dispatch({ type: "DROP_CHIP" });
  }, []);

  const chipLanded = useCallback((slotIndex: number) => {
    const multiplier = MULTIPLIERS[slotIndex] || 0.2;
    dispatch({ type: "CHIP_LANDED", slotIndex, multiplier });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: "RESET_GAME" });
  }, []);

  const canDrop = state.balance >= state.currentBet && !state.isDropping;

  return {
    state,
    setBet,
    setRiskLevel,
    dropChip,
    chipLanded,
    resetGame,
    canDrop,
  };
}

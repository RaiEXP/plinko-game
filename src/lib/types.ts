import { RiskLevel } from './constants';

export interface GameHistoryEntry {
  id: string;
  bet: number;
  multiplier: number;
  winAmount: number;
  timestamp: number;
  slotIndex: number;
}

export interface GameState {
  balance: number;
  currentBet: number;
  riskLevel: RiskLevel;
  isDropping: boolean;
  lastResult: {
    multiplier: number;
    winAmount: number;
    slotIndex: number;
  } | null;
  history: GameHistoryEntry[];
}

export type GameAction =
  | { type: 'SET_BET'; amount: number }
  | { type: 'SET_RISK_LEVEL'; level: RiskLevel }
  | { type: 'DROP_CHIP' }
  | { type: 'CHIP_LANDED'; slotIndex: number; multiplier: number }
  | { type: 'RESET_GAME' }
  | { type: 'LOAD_STATE'; state: Partial<GameState> };

export interface ChipTrailPoint {
  x: number;
  y: number;
  opacity: number;
}

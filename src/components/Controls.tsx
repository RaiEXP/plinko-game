"use client";

import { GAME_CONFIG, RISK_MULTIPLIERS, RiskLevel } from "@/lib/constants";

interface ControlsProps {
  currentBet: number;
  setBet: (amount: number) => void;
  riskLevel: RiskLevel;
  setRiskLevel: (level: RiskLevel) => void;
  onDrop: () => void;
  canDrop: boolean;
  isDropping: boolean;
}

export default function Controls({
  currentBet,
  setBet,
  riskLevel,
  setRiskLevel,
  onDrop,
  canDrop,
  isDropping,
}: ControlsProps) {
  const riskLabels: Record<RiskLevel, { label: string; color: string }> = {
    low: { label: "Low", color: "text-green-600" },
    medium: { label: "Medium", color: "text-blue-600" },
    high: { label: "High", color: "text-red-600" },
  };

  return (
    <div className="ghibli-card p-4 space-y-4">
      {/* Risk Level Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-600">Risk Level</label>
        <div className="flex gap-2">
          {(['low', 'medium', 'high'] as RiskLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => setRiskLevel(level)}
              className={`risk-btn flex-1 ${
                riskLevel === level ? 'active' : ''
              }`}
            >
              {riskLabels[level].label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 text-center">
          {riskLevel === 'low' && 'Lower risk, smaller wins'}
          {riskLevel === 'medium' && 'Balanced risk and reward'}
          {riskLevel === 'high' && 'Higher risk, bigger wins!'}
        </p>
      </div>

      {/* Bet Controls */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-600">Bet Amount</label>
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => {
              const currentIndex = GAME_CONFIG.BET_OPTIONS.indexOf(currentBet);
              if (currentIndex > 0) {
                setBet(GAME_CONFIG.BET_OPTIONS[currentIndex - 1]);
              }
            }}
            disabled={GAME_CONFIG.BET_OPTIONS.indexOf(currentBet) === 0}
            className="bet-btn text-lg"
          >
            -
          </button>
          
          <div className="flex-1 text-center">
            <span className="text-2xl font-bold text-gray-700">${currentBet}</span>
          </div>
          
          <button
            onClick={() => {
              const currentIndex = GAME_CONFIG.BET_OPTIONS.indexOf(currentBet);
              if (currentIndex < GAME_CONFIG.BET_OPTIONS.length - 1) {
                setBet(GAME_CONFIG.BET_OPTIONS[currentIndex + 1]);
              }
            }}
            disabled={GAME_CONFIG.BET_OPTIONS.indexOf(currentBet) === GAME_CONFIG.BET_OPTIONS.length - 1}
            className="bet-btn text-lg"
          >
            +
          </button>
        </div>
        
        {/* Quick bet selection */}
        <div className="flex gap-1 justify-center mt-2">
          {GAME_CONFIG.BET_OPTIONS.map((bet) => (
            <button
              key={bet}
              onClick={() => setBet(bet)}
              className={`text-xs px-2 py-1 rounded-md transition-colors ${
                currentBet === bet
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              ${bet}
            </button>
          ))}
        </div>
      </div>

      {/* Drop Button */}
      <button
        onClick={onDrop}
        disabled={!canDrop || isDropping}
        className={`drop-btn w-full py-3 text-xl font-bold rounded-xl transition-all duration-300 ${
          !canDrop || isDropping ? 'opacity-50 cursor-not-allowed' : 'animate-pulse-soft'
        }`}
      >
        {isDropping ? 'Dropping...' : 'Drop Chip!'}
      </button>
    </div>
  );
}

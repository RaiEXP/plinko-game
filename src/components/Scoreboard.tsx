"use client";

import { GHIBLI_COLORS } from "@/lib/constants";

interface ScoreboardProps {
  balance: number;
  lastResult: {
    multiplier: number;
    winAmount: number;
    slotIndex: number;
  } | null;
}

export default function Scoreboard({ balance, lastResult }: ScoreboardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="ghibli-card p-4 space-y-4">
      {/* Balance */}
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-1">Balance</p>
        <p className="score-display">{formatCurrency(balance)}</p>
      </div>

      {/* Last Result */}
      {lastResult && (
        <div className="text-center p-3 rounded-xl bg-white/50 animate-pulse-soft">
          <p className="text-sm text-gray-500 mb-1">Last Win</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl font-bold" style={{ color: GHIBLI_COLORS.gold }}>
              {lastResult.multiplier}x
            </span>
            <span className="text-lg font-semibold" style={{ color: GHIBLI_COLORS.forest }}>
              +{formatCurrency(lastResult.winAmount)}
            </span>
          </div>
        </div>
      )}

      {/* Animated balance change indicator */}
      {lastResult && lastResult.winAmount > 0 && (
        <div className="text-center">
          <span 
            className="inline-block px-3 py-1 rounded-full text-sm font-semibold animate-float"
            style={{ 
              background: `linear-gradient(135deg, ${GHIBLI_COLORS.gold} 0%, #ffed4a 100%)`,
              color: '#5d4e37'
            }}
          >
            ✨ Winner!
          </span>
        </div>
      )}
    </div>
  );
}

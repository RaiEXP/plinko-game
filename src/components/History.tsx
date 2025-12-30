"use client";

import { GameHistoryEntry } from "@/lib/types";
import { GHIBLI_COLORS, getSlotColor } from "@/lib/constants";

interface HistoryProps {
  history: GameHistoryEntry[];
}

export default function History({ history }: HistoryProps) {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (history.length === 0) {
    return (
      <div className="ghibli-card p-4">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Recent Games</h3>
        <p className="text-center text-gray-400 py-8">
          No games yet. Drop a chip to start!
        </p>
      </div>
    );
  }

  return (
    <div className="ghibli-card p-4">
      <h3 className="text-lg font-semibold text-gray-700 mb-3">Recent Games</h3>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
        {history.map((entry) => (
          <div 
            key={entry.id}
            className="history-item"
            style={{ 
              borderLeft: `4px solid ${getSlotColor(entry.multiplier)}`
            }}
          >
            <div className="flex items-center gap-3">
              <span 
                className="text-lg font-bold"
                style={{ color: getSlotColor(entry.multiplier) }}
              >
                {entry.multiplier}x
              </span>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500">{formatTime(entry.timestamp)}</span>
                <span className="text-xs text-gray-400">Bet: {formatCurrency(entry.bet)}</span>
              </div>
            </div>
            <span 
              className={`font-semibold ${
                entry.winAmount > 0 ? 'text-green-600' : 'text-red-500'
              }`}
            >
              {entry.winAmount > 0 ? '+' : ''}{formatCurrency(entry.winAmount)}
            </span>
          </div>
        ))}
      </div>
      
      {/* Summary */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Total Games</span>
          <span className="font-semibold text-gray-700">{history.length}</span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span className="text-gray-500">Total Won</span>
          <span className="font-semibold text-green-600">
            +{formatCurrency(history.reduce((sum, h) => sum + h.winAmount, 0))}
          </span>
        </div>
      </div>
    </div>
  );
}

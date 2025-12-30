"use client";

import { useCallback } from "react";
import GameBoard from "@/components/GameBoard";
import Controls from "@/components/Controls";
import Scoreboard from "@/components/Scoreboard";
import History from "@/components/History";
import { useGameState } from "@/hooks/useGameState";

export default function Home() {
  const { 
    state, 
    setBet, 
    setRiskLevel, 
    dropChip, 
    chipLanded, 
    resetGame, 
    canDrop 
  } = useGameState();

  const handleDropStart = useCallback(() => {
    dropChip();
  }, [dropChip]);

  const handleChipLanded = useCallback(
    (slotIndex: number) => {
      chipLanded(slotIndex);
    },
    [chipLanded]
  );

  return (
    <main className="min-h-screen py-6 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-700 mb-2">
            ✨ <span className="bg-gradient-to-r from-green-500 to-sky-500 text-transparent bg-clip-text">PLINKO</span>
          </h1>
          <p className="text-gray-500">
            Drop the chip and watch it bounce to win!
          </p>
        </header>

        {/* Main Game Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4 lg:gap-6 items-start">
          {/* Left Sidebar - Controls & Scoreboard */}
          <div className="space-y-4 order-2 lg:order-1">
            <Scoreboard
              balance={state.balance}
              lastResult={state.lastResult}
            />
            <Controls
              currentBet={state.currentBet}
              setBet={setBet}
              riskLevel={state.riskLevel}
              setRiskLevel={setRiskLevel}
              onDrop={handleDropStart}
              canDrop={canDrop}
              isDropping={state.isDropping}
            />
          </div>

          {/* Center - Game Board */}
          <div className="flex justify-center order-1 lg:order-2">
            <GameBoard
              onChipLanded={handleChipLanded}
              isDropping={state.isDropping}
              onDropStart={handleDropStart}
              canDrop={canDrop}
              riskLevel={state.riskLevel}
            />
          </div>

          {/* Right Sidebar - History */}
          <div className="order-3 hidden lg:block">
            <History history={state.history} />
          </div>
        </div>

        {/* Mobile History (visible only on mobile) */}
        <div className="lg:hidden mt-4">
          <History history={state.history} />
        </div>

        {/* Footer Info */}
        <footer className="mt-6 text-center text-gray-400 text-sm">
          <p>
            Tap the drop zone to release a chip.
          </p>
          <p className="mt-1">
            🎯 Center slots have higher multipliers • 💰 Balance saved automatically
          </p>
        </footer>
      </div>
    </main>
  );
}

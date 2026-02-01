'use client';

import { useReversi } from '@/hooks/useReversi';
import { Board } from '@/components/Board';
import { ScoreBar } from '@/components/ScoreBar';
import { useState, useEffect } from 'react';

export default function Home() {
  const {
    gameState,
    blackPercent,
    whitePercent,
    evaluationDetails,
    placeStone,
    undo,
    reset,
    canUndo,
  } = useReversi();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-4xl animate-bounce">🎮</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-900 to-purple-900">
      <div className="flex flex-col items-center justify-between min-h-screen py-4 px-2 safe-area-top safe-area-bottom">
        {/* Header */}
        <header className="text-center py-2">
          <h1 className="text-3xl font-black bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            🎯 Reversi
          </h1>
          <p className="text-purple-300 text-xs mt-1">本格AI評価で優勢がわかる！</p>
        </header>

        {/* Score Bar */}
        <ScoreBar
          blackCount={gameState.blackCount}
          whiteCount={gameState.whiteCount}
          blackPercent={blackPercent}
          whitePercent={whitePercent}
          currentPlayer={gameState.currentPlayer}
          evaluationDetails={evaluationDetails}
        />

        {/* Game Board */}
        <div className="flex-1 flex items-center justify-center py-4">
          <Board
            board={gameState.board}
            validMoves={gameState.validMoves}
            lastMove={gameState.lastMove}
            flippedStones={gameState.flippedStones}
            onPlaceStone={placeStone}
            disabled={gameState.gameOver}
          />
        </div>

        {/* Game Over Modal */}
        {gameState.gameOver && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-gradient-to-br from-purple-800 to-indigo-900 p-6 rounded-2xl shadow-2xl text-center max-w-sm mx-4 border border-purple-500/30">
              <div className="text-6xl mb-4">
                {gameState.winner === 'black' ? '⚫' : gameState.winner === 'white' ? '⚪' : '🤝'}
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                {gameState.winner === 'draw'
                  ? '引き分け！'
                  : `${gameState.winner === 'black' ? '黒' : '白'}の勝ち！`}
              </h2>
              <p className="text-purple-300 mb-4">
                ⚫ {gameState.blackCount} - {gameState.whiteCount} ⚪
              </p>
              <button
                onClick={reset}
                className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-bold text-lg
                           hover:from-pink-400 hover:to-purple-400 transition-all shadow-lg
                           active:scale-95"
              >
                もう一度！ 🎮
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="w-full max-w-md px-4 pb-4 space-y-2">
          <div className="flex gap-2">
            {/* Undo Button */}
            <button
              onClick={undo}
              disabled={!canUndo || gameState.gameOver}
              className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-bold
                         hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed
                         transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
              戻る
            </button>

            {/* New Game Button */}
            <button
              onClick={reset}
              className="flex-1 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl font-bold
                         hover:from-pink-500 hover:to-purple-500 transition-all shadow-lg
                         active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              新規ゲーム
            </button>
          </div>
          
          {/* Hint */}
          <p className="text-center text-purple-400 text-xs">
            🔊 タップで音が鳴る | 📍位置 ⬛角 🔄動き 🛡️安定性
          </p>
        </div>
      </div>
    </main>
  );
}

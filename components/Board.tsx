'use client';

import { memo } from 'react';
import { Stone } from './Stone';
import { Board as BoardType, Position } from '@/lib/reversiLogic';

interface BoardProps {
  board: BoardType;
  validMoves: Position[];
  lastMove: Position | null;
  flippedStones: Position[];
  onPlaceStone: (x: number, y: number) => void;
  disabled?: boolean;
}

export const Board = memo(function Board({
  board,
  validMoves,
  lastMove,
  flippedStones,
  onPlaceStone,
  disabled = false,
}: BoardProps) {
  const isValidMove = (x: number, y: number) =>
    validMoves.some((m) => m.x === x && m.y === y);

  const isLastMove = (x: number, y: number) =>
    lastMove?.x === x && lastMove?.y === y;

  const isFlipped = (x: number, y: number) =>
    flippedStones.some((s) => s.x === x && s.y === y);

  return (
    <div className="relative">
      {/* Board container with gradient border */}
      <div className="p-2 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 rounded-2xl shadow-2xl">
        <div className="grid grid-cols-8 gap-1 p-2 bg-emerald-700 rounded-xl">
          {Array.from({ length: 8 }).map((_, y) =>
            Array.from({ length: 8 }).map((_, x) => {
              const stone = board[y][x];
              const canPlace = !disabled && isValidMove(x, y);
              const isLast = isLastMove(x, y);
              const wasFlipped = isFlipped(x, y);

              return (
                <div
                  key={`${x}-${y}`}
                  onClick={() => canPlace && onPlaceStone(x, y)}
                  className={`
                    relative aspect-square rounded-lg
                    transition-all duration-200
                    ${canPlace 
                      ? 'cursor-pointer bg-emerald-600 hover:bg-emerald-500 hover:scale-105' 
                      : 'bg-emerald-600'
                    }
                    ${isLast ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-emerald-700' : ''}
                  `}
                  style={{
                    width: 'clamp(32px, 10vw, 48px)',
                    height: 'clamp(32px, 10vw, 48px)',
                  }}
                >
                  {/* Valid move indicator */}
                  {canPlace && !stone && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-white/30 animate-pulse" />
                    </div>
                  )}

                  {/* Stone */}
                  {stone && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Stone color={stone} isFlipping={wasFlipped} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
});

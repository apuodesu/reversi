'use client';

import { memo } from 'react';

interface ScoreBarProps {
  blackCount: number;
  whiteCount: number;
  blackPercent: number;
  whitePercent: number;
  currentPlayer: 'black' | 'white';
  evaluationDetails?: {
    position: number;
    corners: number;
    mobility: number;
    stability: number;
  } | null;
}

export const ScoreBar = memo(function ScoreBar({
  blackCount,
  whiteCount,
  blackPercent,
  whitePercent,
  currentPlayer,
  evaluationDetails,
}: ScoreBarProps) {
  // Determine who is winning
  const blackWinning = blackPercent > 55;
  const whiteWinning = whitePercent > 55;

  return (
    <div className="w-full max-w-md space-y-2 px-2">
      {/* Score display */}
      <div className="flex justify-between items-center">
        <div className={`
          flex items-center gap-2 px-3 py-1.5 rounded-full transition-all
          ${currentPlayer === 'black' 
            ? 'bg-gray-800 ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/20' 
            : 'bg-gray-800/50'
          }
          ${blackWinning ? 'scale-105' : ''}
        `}>
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-600 to-black shadow" />
          <span className="text-white font-bold text-lg">{blackCount}</span>
        </div>

        {/* Advantage indicator */}
        <div className="flex flex-col items-center">
          <span className={`text-2xl font-black ${
            blackWinning ? 'text-gray-300' : whiteWinning ? 'text-white' : 'text-purple-400'
          }`}>
            {blackWinning ? '⚫' : whiteWinning ? '⚪' : '⚖️'}
          </span>
          <span className="text-xs text-purple-400">優勢</span>
        </div>

        <div className={`
          flex items-center gap-2 px-3 py-1.5 rounded-full transition-all
          ${currentPlayer === 'white' 
            ? 'bg-gray-200 ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/20' 
            : 'bg-gray-200/50'
          }
          ${whiteWinning ? 'scale-105' : ''}
        `}>
          <span className="text-gray-800 font-bold text-lg">{whiteCount}</span>
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-white to-gray-200 border border-gray-300 shadow" />
        </div>
      </div>

      {/* Progress bar with percentage */}
      <div className="relative">
        <div className="h-6 bg-gray-700 rounded-full overflow-hidden flex shadow-inner">
          <div
            className={`
              transition-all duration-500 ease-out flex items-center justify-center
              ${blackPercent > 50 
                ? 'bg-gradient-to-r from-gray-900 via-gray-700 to-gray-800' 
                : 'bg-gradient-to-r from-gray-800 to-gray-700'
              }
            `}
            style={{ width: `${blackPercent}%` }}
          >
            {blackPercent >= 20 && (
              <span className="text-xs font-bold text-white drop-shadow">
                {blackPercent}%
              </span>
            )}
          </div>
          <div
            className={`
              transition-all duration-500 ease-out flex items-center justify-center
              ${whitePercent > 50 
                ? 'bg-gradient-to-r from-gray-100 via-white to-gray-200' 
                : 'bg-gradient-to-r from-gray-200 to-white'
              }
            `}
            style={{ width: `${whitePercent}%` }}
          >
            {whitePercent >= 20 && (
              <span className="text-xs font-bold text-gray-800 drop-shadow">
                {whitePercent}%
              </span>
            )}
          </div>
        </div>
        
        {/* Center marker */}
        <div className="absolute top-0 left-1/2 w-0.5 h-6 bg-yellow-400 -translate-x-1/2 opacity-50" />
      </div>

      {/* Evaluation details (optional) */}
      {evaluationDetails && (
        <div className="flex justify-center gap-2 text-[10px] text-purple-400/70">
          <span title="位置価値">📍{evaluationDetails.position > 0 ? '+' : ''}{evaluationDetails.position}</span>
          <span title="コーナー">⬛{evaluationDetails.corners > 0 ? '+' : ''}{evaluationDetails.corners}</span>
          <span title="モビリティ">🔄{evaluationDetails.mobility > 0 ? '+' : ''}{Math.round(evaluationDetails.mobility)}</span>
          <span title="安定性">🛡️{evaluationDetails.stability > 0 ? '+' : ''}{evaluationDetails.stability}</span>
        </div>
      )}

      {/* Turn indicator */}
      <div className="text-center text-sm font-medium">
        {currentPlayer === 'black' ? (
          <span className="text-gray-300">⚫ 黒の番</span>
        ) : (
          <span className="text-white">⚪ 白の番</span>
        )}
      </div>
    </div>
  );
});

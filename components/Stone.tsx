'use client';

import { memo } from 'react';

interface StoneProps {
  color: 'black' | 'white';
  isFlipping?: boolean;
}

export const Stone = memo(function Stone({ color, isFlipping = false }: StoneProps) {
  return (
    <div
      className={`
        w-[85%] h-[85%] rounded-full
        transition-all duration-300
        ${isFlipping ? 'animate-flip' : 'animate-pop'}
        ${color === 'black'
          ? 'bg-gradient-to-br from-gray-600 via-gray-800 to-black shadow-lg'
          : 'bg-gradient-to-br from-white via-gray-100 to-gray-300 shadow-lg border border-gray-300'
        }
      `}
      style={{
        boxShadow: color === 'black'
          ? 'inset 2px 2px 4px rgba(255,255,255,0.1), 2px 2px 8px rgba(0,0,0,0.5)'
          : 'inset 2px 2px 4px rgba(255,255,255,0.8), 2px 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      {/* Shine effect */}
      <div
        className={`
          absolute top-[15%] left-[20%] w-[30%] h-[20%] rounded-full
          ${color === 'black'
            ? 'bg-gradient-to-br from-gray-400/20 to-transparent'
            : 'bg-gradient-to-br from-white/80 to-transparent'
          }
        `}
      />
    </div>
  );
});

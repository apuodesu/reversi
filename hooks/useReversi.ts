'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { GameState, createGameState, makeMove, undoMove } from '@/lib/reversiLogic';
import { evaluatePosition, isEndGame, getEndGameEvaluation } from '@/lib/evaluation';
import { useSound } from './useSound';

export function useReversi() {
  const [gameState, setGameState] = useState<GameState>(() => createGameState());
  const { playSound } = useSound();

  const handlePlaceStone = useCallback((x: number, y: number) => {
    setGameState((prev) => {
      const newState = makeMove(prev, x, y);
      if (newState) {
        // Play place sound immediately
        playSound('place');
        
        // Play flip sounds with slight delay
        if (newState.flippedStones.length > 0) {
          setTimeout(() => playSound('flip'), 80);
        }

        return newState;
      }
      return prev;
    });
  }, [playSound]);

  const handleUndo = useCallback(() => {
    setGameState((prev) => {
      const newState = undoMove(prev);
      if (newState) {
        playSound('undo');
        return newState;
      }
      return prev;
    });
  }, [playSound]);

  const handleReset = useCallback(() => {
    setGameState(createGameState());
  }, []);

  // Play end game sound
  useEffect(() => {
    if (gameState.gameOver && gameState.winner) {
      setTimeout(() => {
        if (gameState.winner === 'draw') {
          playSound('draw');
        } else {
          playSound('win');
        }
      }, 300);
    }
  }, [gameState.gameOver, gameState.winner, playSound]);

  // Calculate advantage using advanced evaluation
  const { blackPercent, whitePercent, evaluationDetails } = useMemo(() => {
    // 終盤は石の数が重要
    if (isEndGame(gameState.board) || gameState.gameOver) {
      const endEval = getEndGameEvaluation(gameState.board);
      return {
        blackPercent: endEval.blackAdvantage,
        whitePercent: endEval.whiteAdvantage,
        evaluationDetails: null,
      };
    }

    // 序盤・中盤は位置価値、コーナー、モビリティ、安定性で評価
    const evaluation = evaluatePosition(gameState.board, 'black');
    return {
      blackPercent: evaluation.blackAdvantage,
      whitePercent: evaluation.whiteAdvantage,
      evaluationDetails: evaluation.details,
    };
  }, [gameState.board, gameState.gameOver]);

  return {
    gameState,
    blackPercent,
    whitePercent,
    evaluationDetails,
    placeStone: handlePlaceStone,
    undo: handleUndo,
    reset: handleReset,
    canUndo: gameState.history.length > 0,
  };
}

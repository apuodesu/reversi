// Advanced Reversi Evaluation Logic
// オセロの本格的な優勢判定

import { Board, Stone, getValidMoves, getOpponent } from './reversiLogic';

// Position weights (コーナー、辺、中央の価値)
// 角は最高価値、Xマス（角の斜め隣）は最低価値
// 世界トップレベルAIのアルゴリズムに基づく最適化版
const POSITION_WEIGHTS = [
  [120, -20,  20,   5,   5,  20, -20, 120],
  [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
  [ 20,  -5,  15,   3,   3,  15,  -5,  20],
  [  5,  -5,   3,   3,   3,   3,  -5,   5],
  [  5,  -5,   3,   3,   3,   3,  -5,   5],
  [ 20,  -5,  15,   3,   3,  15,  -5,  20],
  [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
  [120, -20,  20,   5,   5,  20, -20, 120],
];

// コーナーの座標
const CORNERS = [
  { x: 0, y: 0 }, { x: 7, y: 0 },
  { x: 0, y: 7 }, { x: 7, y: 7 },
];

// 角が取られたら隣接マスの価値が上がる
function getAdjustedWeights(board: Board): number[][] {
  const weights = POSITION_WEIGHTS.map(row => [...row]);
  
  // 角が取られていたら、隣接マスの価値を調整
  const cornerAdjustments = [
    { corner: { x: 0, y: 0 }, adjacent: [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 1, y: 1 }] },
    { corner: { x: 7, y: 0 }, adjacent: [{ x: 6, y: 0 }, { x: 7, y: 1 }, { x: 6, y: 1 }] },
    { corner: { x: 0, y: 7 }, adjacent: [{ x: 0, y: 6 }, { x: 1, y: 7 }, { x: 1, y: 6 }] },
    { corner: { x: 7, y: 7 }, adjacent: [{ x: 6, y: 7 }, { x: 7, y: 6 }, { x: 6, y: 6 }] },
  ];

  for (const { corner, adjacent } of cornerAdjustments) {
    if (board[corner.y][corner.x] !== null) {
      // 角が取られていたら、隣接マスの価値を上げる
      for (const adj of adjacent) {
        weights[adj.y][adj.x] = Math.abs(weights[adj.y][adj.x]) + 10;
      }
    }
  }

  return weights;
}

// 位置価値スコア
function getPositionScore(board: Board, color: Stone): number {
  if (!color) return 0;
  
  const weights = getAdjustedWeights(board);
  let score = 0;
  
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] === color) {
        score += weights[y][x];
      } else if (board[y][x] === getOpponent(color)) {
        score -= weights[y][x];
      }
    }
  }
  
  return score;
}

// コーナー支配スコア
function getCornerScore(board: Board, color: Stone): number {
  if (!color) return 0;
  
  let myCorners = 0;
  let oppCorners = 0;
  const opponent = getOpponent(color);
  
  for (const { x, y } of CORNERS) {
    if (board[y][x] === color) myCorners++;
    else if (board[y][x] === opponent) oppCorners++;
  }
  
  return (myCorners - oppCorners) * 35;
}

// モビリティスコア（打てる手の数）
function getMobilityScore(board: Board, color: Stone): number {
  if (!color) return 0;
  
  const myMoves = getValidMoves(board, color).length;
  const oppMoves = getValidMoves(board, getOpponent(color)).length;
  
  if (myMoves + oppMoves === 0) return 0;
  return ((myMoves - oppMoves) / (myMoves + oppMoves)) * 25;
}

// 確定石スコア（取られない石）
function getStabilityScore(board: Board, color: Stone): number {
  if (!color) return 0;
  
  const opponent = getOpponent(color);
  let myStable = 0;
  let oppStable = 0;

  // 簡易的な確定石判定（角からの連続）
  const isStable = (x: number, y: number, c: Stone): boolean => {
    if (board[y][x] !== c) return false;
    
    // 角は確定
    if ((x === 0 || x === 7) && (y === 0 || y === 7)) return true;
    
    // 辺で角に繋がっていれば確定
    if (y === 0 || y === 7) {
      let leftStable = true;
      let rightStable = true;
      for (let i = x - 1; i >= 0; i--) {
        if (board[y][i] !== c) { leftStable = false; break; }
      }
      for (let i = x + 1; i <= 7; i++) {
        if (board[y][i] !== c) { rightStable = false; break; }
      }
      return leftStable || rightStable;
    }
    if (x === 0 || x === 7) {
      let topStable = true;
      let bottomStable = true;
      for (let i = y - 1; i >= 0; i--) {
        if (board[i][x] !== c) { topStable = false; break; }
      }
      for (let i = y + 1; i <= 7; i++) {
        if (board[i][x] !== c) { bottomStable = false; break; }
      }
      return topStable || bottomStable;
    }
    
    return false;
  };

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (isStable(x, y, color)) myStable++;
      if (isStable(x, y, opponent)) oppStable++;
    }
  }

  return (myStable - oppStable) * 20;
}

// 総合評価（-100 ~ +100 にスケール）
export function evaluatePosition(board: Board, color: 'black' | 'white'): {
  score: number;
  blackAdvantage: number; // 0-100%
  whiteAdvantage: number; // 0-100%
  details: {
    position: number;
    corners: number;
    mobility: number;
    stability: number;
  };
} {
  const positionScore = getPositionScore(board, color);
  const cornerScore = getCornerScore(board, color);
  const mobilityScore = getMobilityScore(board, color);
  const stabilityScore = getStabilityScore(board, color);

  // 重み付け合計
  const totalScore = positionScore + cornerScore + mobilityScore + stabilityScore;

  // -500 ~ +500 を 0 ~ 100% にスケール
  const normalizedScore = Math.max(-500, Math.min(500, totalScore));
  const percentage = ((normalizedScore + 500) / 1000) * 100;

  const blackAdv = color === 'black' ? percentage : 100 - percentage;
  const whiteAdv = 100 - blackAdv;

  return {
    score: totalScore,
    blackAdvantage: Math.round(blackAdv),
    whiteAdvantage: Math.round(whiteAdv),
    details: {
      position: positionScore,
      corners: cornerScore,
      mobility: mobilityScore,
      stability: stabilityScore,
    },
  };
}

// ゲーム終盤判定
export function isEndGame(board: Board): boolean {
  let count = 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] !== null) count++;
    }
  }
  return count >= 50; // 50手以上で終盤
}

// 終盤は石の数が重要になる
export function getEndGameEvaluation(board: Board): {
  blackAdvantage: number;
  whiteAdvantage: number;
} {
  let black = 0;
  let white = 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] === 'black') black++;
      else if (board[y][x] === 'white') white++;
    }
  }
  
  const total = black + white;
  if (total === 0) return { blackAdvantage: 50, whiteAdvantage: 50 };
  
  return {
    blackAdvantage: Math.round((black / total) * 100),
    whiteAdvantage: Math.round((white / total) * 100),
  };
}

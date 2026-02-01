// Reversi (Othello) Game Logic

export type Stone = 'black' | 'white' | null;
export type Board = Stone[][];
export type Position = { x: number; y: number };

export interface GameState {
  board: Board;
  currentPlayer: 'black' | 'white';
  blackCount: number;
  whiteCount: number;
  gameOver: boolean;
  winner: 'black' | 'white' | 'draw' | null;
  validMoves: Position[];
  lastMove: Position | null;
  flippedStones: Position[];
  history: Board[]; // 履歴追加
  playerHistory: ('black' | 'white')[]; // プレイヤー履歴追加
}

const DIRECTIONS = [
  { dx: -1, dy: -1 }, { dx: 0, dy: -1 }, { dx: 1, dy: -1 },
  { dx: -1, dy: 0 },                      { dx: 1, dy: 0 },
  { dx: -1, dy: 1 },  { dx: 0, dy: 1 },  { dx: 1, dy: 1 },
];

// Create initial board (8x8 with center 4 stones)
export function createBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
  board[3][3] = 'white';
  board[3][4] = 'black';
  board[4][3] = 'black';
  board[4][4] = 'white';
  return board;
}

// Get opponent color
export function getOpponent(color: 'black' | 'white'): 'black' | 'white' {
  return color === 'black' ? 'white' : 'black';
}

// Count stones
export function countStones(board: Board): { black: number; white: number } {
  let black = 0;
  let white = 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] === 'black') black++;
      else if (board[y][x] === 'white') white++;
    }
  }
  return { black, white };
}

// Get stones to flip in one direction
function getFlipsInDirection(
  board: Board,
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: 'black' | 'white'
): Position[] {
  const opponent = getOpponent(color);
  const flips: Position[] = [];
  let cx = x + dx;
  let cy = y + dy;

  while (cx >= 0 && cx < 8 && cy >= 0 && cy < 8) {
    if (board[cy][cx] === opponent) {
      flips.push({ x: cx, y: cy });
    } else if (board[cy][cx] === color) {
      return flips;
    } else {
      return [];
    }
    cx += dx;
    cy += dy;
  }
  return [];
}

// Get all stones to flip for a move
export function getFlips(
  board: Board,
  x: number,
  y: number,
  color: 'black' | 'white'
): Position[] {
  if (board[y][x] !== null) return [];

  let allFlips: Position[] = [];
  for (const { dx, dy } of DIRECTIONS) {
    const flips = getFlipsInDirection(board, x, y, dx, dy, color);
    allFlips = [...allFlips, ...flips];
  }
  return allFlips;
}

// Check if move is valid
export function isValidMove(
  board: Board,
  x: number,
  y: number,
  color: 'black' | 'white'
): boolean {
  return getFlips(board, x, y, color).length > 0;
}

// Get all valid moves for a player
export function getValidMoves(board: Board, color: 'black' | 'white'): Position[] {
  const moves: Position[] = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (isValidMove(board, x, y, color)) {
        moves.push({ x, y });
      }
    }
  }
  return moves;
}

// Place stone and flip
export function placeStone(
  board: Board,
  x: number,
  y: number,
  color: 'black' | 'white'
): { newBoard: Board; flipped: Position[] } | null {
  const flips = getFlips(board, x, y, color);
  if (flips.length === 0) return null;

  const newBoard = board.map(row => [...row]);
  newBoard[y][x] = color;
  for (const pos of flips) {
    newBoard[pos.y][pos.x] = color;
  }
  return { newBoard, flipped: flips };
}

// Check if game is over
export function checkGameOver(board: Board): boolean {
  const blackMoves = getValidMoves(board, 'black');
  const whiteMoves = getValidMoves(board, 'white');
  return blackMoves.length === 0 && whiteMoves.length === 0;
}

// Get winner
export function getWinner(board: Board): 'black' | 'white' | 'draw' {
  const { black, white } = countStones(board);
  if (black > white) return 'black';
  if (white > black) return 'white';
  return 'draw';
}

// Create initial game state
export function createGameState(): GameState {
  const board = createBoard();
  const { black, white } = countStones(board);
  return {
    board,
    currentPlayer: 'black',
    blackCount: black,
    whiteCount: white,
    gameOver: false,
    winner: null,
    validMoves: getValidMoves(board, 'black'),
    lastMove: null,
    flippedStones: [],
    history: [],
    playerHistory: [],
  };
}

// Make a move and return new state
export function makeMove(state: GameState, x: number, y: number): GameState | null {
  const result = placeStone(state.board, x, y, state.currentPlayer);
  if (!result) return null;

  const { newBoard, flipped } = result;
  const { black, white } = countStones(newBoard);
  const opponent = getOpponent(state.currentPlayer);

  // Check if opponent can move
  let nextPlayer = opponent;
  let validMoves = getValidMoves(newBoard, opponent);
  
  // If opponent can't move, current player continues
  if (validMoves.length === 0) {
    validMoves = getValidMoves(newBoard, state.currentPlayer);
    if (validMoves.length > 0) {
      nextPlayer = state.currentPlayer;
    }
  }

  const gameOver = checkGameOver(newBoard);
  const winner = gameOver ? getWinner(newBoard) : null;

  return {
    board: newBoard,
    currentPlayer: nextPlayer,
    blackCount: black,
    whiteCount: white,
    gameOver,
    winner,
    validMoves,
    lastMove: { x, y },
    flippedStones: flipped,
    history: [...state.history, state.board],
    playerHistory: [...state.playerHistory, state.currentPlayer],
  };
}

// Undo move
export function undoMove(state: GameState): GameState | null {
  if (state.history.length === 0) return null;

  const previousBoard = state.history[state.history.length - 1];
  const previousPlayer = state.playerHistory[state.playerHistory.length - 1];
  const { black, white } = countStones(previousBoard);

  return {
    board: previousBoard,
    currentPlayer: previousPlayer,
    blackCount: black,
    whiteCount: white,
    gameOver: false,
    winner: null,
    validMoves: getValidMoves(previousBoard, previousPlayer),
    lastMove: null,
    flippedStones: [],
    history: state.history.slice(0, -1),
    playerHistory: state.playerHistory.slice(0, -1),
  };
}

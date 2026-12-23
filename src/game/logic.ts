import type { Board, Difficulty, GameStatus, MoveResult, Player, WinLine } from './types';
import { WIN_LINES } from './types';
import { bestMove } from './minimax';

export function emptyBoard(): Board {
  return Array(9).fill(null);
}

export function checkWinner(board: Board): WinLine {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const v = board[a];
    if (v !== null && v === board[b] && v === board[c]) return line;
  }
  return null;
}

function evaluate(board: Board): { winLine: WinLine; status: GameStatus } {
  const winLine = checkWinner(board);
  if (winLine !== null) return { winLine, status: 'won' };
  if (board.every((cell) => cell !== null)) return { winLine: null, status: 'draw' };
  return { winLine: null, status: 'playing' };
}

export function isDraw(board: Board): boolean {
  return evaluate(board).status === 'draw';
}

export function applyMove(board: Board, index: number, player: Player): MoveResult {
  const current = evaluate(board);
  if (index < 0 || index > 8 || board[index] !== null || current.status !== 'playing') {
    return { board, ...current };
  }
  const next = board.slice();
  next[index] = player;
  return { board: next, ...evaluate(next) };
}

export function chooseAIMove(board: Board, difficulty: Difficulty): number {
  const options = board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
  if (options.length === 0) return -1;
  if (difficulty === 'easy') {
    return options[Math.floor(Math.random() * options.length)];
  }
  return bestMove(board, 'O');
}

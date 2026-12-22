import { checkWinner } from './logic';
import type { Board, Player } from './types';

type Memo = Map<string, number>;

function boardKey(board: Board, player: Player): string {
  return board.map((c) => c ?? '.').join('') + player;
}

function minimax(board: Board, player: Player, ai: Player, depth: number, memo: Memo): number {
  const winLine = checkWinner(board);
  if (winLine !== null) return board[winLine[0]] === ai ? 10 - depth : depth - 10;
  if (board.every((cell) => cell !== null)) return 0;

  const key = boardKey(board, player);
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  const nextPlayer: Player = player === 'X' ? 'O' : 'X';
  let best = player === ai ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    const next = board.slice();
    next[i] = player;
    const score = minimax(next, nextPlayer, ai, depth + 1, memo);
    best = player === ai ? Math.max(best, score) : Math.min(best, score);
  }
  memo.set(key, best);
  return best;
}

export function bestMove(board: Board, ai: Player): number {
  const memo: Memo = new Map();
  const opponent: Player = ai === 'X' ? 'O' : 'X';
  let move = -1;
  let best = -Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    const next = board.slice();
    next[i] = ai;
    const score = minimax(next, opponent, ai, 1, memo);
    if (score > best) {
      best = score;
      move = i;
    }
  }
  return move;
}

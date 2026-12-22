import { describe, expect, it } from 'vitest';
import { applyMove, chooseAIMove, emptyBoard } from './logic';
import { bestMove } from './minimax';
import type { Board, Player } from './types';

function empties(board: Board): number[] {
  return board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
}

function playGame(xMove: (b: Board) => number): 'X' | 'O' | 'draw' {
  let board = emptyBoard();
  let current: Player = 'X';
  for (let turn = 0; turn < 9; turn++) {
    const index = current === 'X' ? xMove(board) : chooseAIMove(board, 'hard');
    const result = applyMove(board, index, current);
    board = result.board;
    if (result.status === 'won') return current;
    if (result.status === 'draw') return 'draw';
    current = current === 'X' ? 'O' : 'X';
  }
  return 'draw';
}

describe('chooseAIMove', () => {
  it('easy always returns a valid empty cell', () => {
    const board: Board = ['X', null, 'O', null, 'X', null, null, 'O', null];
    for (let i = 0; i < 50; i++) {
      const move = chooseAIMove(board, 'easy');
      expect(empties(board)).toContain(move);
    }
  });

  it('returns -1 on a full board', () => {
    const board: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(chooseAIMove(board, 'easy')).toBe(-1);
    expect(chooseAIMove(board, 'hard')).toBe(-1);
  });

  it('hard takes an immediate win', () => {
    const board: Board = ['X', null, null, 'O', 'O', null, 'X', null, null];
    expect(chooseAIMove(board, 'hard')).toBe(5);
  });

  it('hard blocks an immediate loss', () => {
    const board: Board = ['X', 'X', null, null, 'O', null, null, null, null];
    expect(chooseAIMove(board, 'hard')).toBe(2);
  });
});

describe('bestMove / unbeatability', () => {
  it('hard AI never loses from any opening against optimal X', () => {
    for (let opening = 0; opening < 9; opening++) {
      const result = playGame((board) =>
        board.every((c) => c === null) ? opening : bestMove(board, 'X'),
      );
      expect(result, `opening ${opening}`).not.toBe('X');
    }
  });

  it('hard AI never loses to a random opponent over 500 games', () => {
    for (let game = 0; game < 500; game++) {
      const result = playGame((board) => {
        const options = empties(board);
        return options[Math.floor(Math.random() * options.length)];
      });
      expect(result, `game ${game}`).not.toBe('X');
    }
  });
});

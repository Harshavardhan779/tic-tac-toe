import { describe, expect, it } from 'vitest';
import { applyMove, checkWinner, emptyBoard, isDraw } from './logic';
import { WIN_LINES } from './types';

describe('emptyBoard', () => {
  it('returns 9 null cells', () => {
    const board = emptyBoard();
    expect(board).toHaveLength(9);
    expect(board.every((c) => c === null)).toBe(true);
  });
});

describe('checkWinner', () => {
  it.for(WIN_LINES)('detects a win on line %j', (line) => {
    const board = emptyBoard();
    for (const i of line) board[i] = 'X';
    expect(checkWinner(board)).toEqual(line);
  });

  it('returns null on a board with no winner', () => {
    const board: (string | null)[] = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(checkWinner(board as never)).toBeNull();
  });

  it('returns null on an empty board', () => {
    expect(checkWinner(emptyBoard())).toBeNull();
  });
});

describe('isDraw', () => {
  it('is true on a full board with no winner', () => {
    const board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(isDraw(board as never)).toBe(true);
  });

  it('is false when the board is not full', () => {
    const board = emptyBoard();
    expect(isDraw(board)).toBe(false);
  });

  it('is false when there is a winner', () => {
    const board = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(isDraw(board as never)).toBe(false);
  });
});

describe('applyMove', () => {
  it('places the mark and returns the new board', () => {
    const result = applyMove(emptyBoard(), 4, 'X');
    expect(result.board[4]).toBe('X');
    expect(result.board).not.toBe(emptyBoard());
    expect(result.status).toBe('playing');
    expect(result.winLine).toBeNull();
  });

  it('reports a win with the winning line', () => {
    const board = ['X', 'X', null, 'O', 'O', null, null, null, null];
    const result = applyMove(board as never, 2, 'X');
    expect(result.status).toBe('won');
    expect(result.winLine).toEqual([0, 1, 2]);
  });

  it('reports a draw on the last move', () => {
    const board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', null];
    const result = applyMove(board as never, 8, 'X');
    expect(result.status).toBe('draw');
    expect(result.winLine).toBeNull();
  });

  it('returns the same board reference for an occupied cell', () => {
    const board = ['X', null, null, null, null, null, null, null, null];
    const result = applyMove(board as never, 0, 'O');
    expect(result.board).toBe(board);
    expect(result.status).toBe('playing');
  });

  it('returns the same board reference for an out-of-range index', () => {
    const board = emptyBoard();
    expect(applyMove(board, -1, 'X').board).toBe(board);
    expect(applyMove(board, 9, 'X').board).toBe(board);
  });

  it('returns the same board reference when the game is already over', () => {
    const board = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    const result = applyMove(board as never, 5, 'O');
    expect(result.board).toBe(board);
    expect(result.status).toBe('won');
    expect(result.winLine).toEqual([0, 1, 2]);
  });
});

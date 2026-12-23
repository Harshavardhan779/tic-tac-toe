import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGame } from './useGame';

const strictWrapper = ({ children }: { children: ReactNode }) => (
  <StrictMode>{children}</StrictMode>
);

function setup() {
  return renderHook(() => useGame(), { wrapper: strictWrapper });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useGame', () => {
  it('starts with an empty board, X to move, zero score', () => {
    const { result } = setup();
    expect(result.current.board.every((c) => c === null)).toBe(true);
    expect(result.current.current).toBe('X');
    expect(result.current.status).toBe('playing');
    expect(result.current.score).toEqual({ x: 0, o: 0, draw: 0 });
    expect(result.current.winner).toBeNull();
  });

  it('places marks and alternates turns in 2p mode', () => {
    const { result } = setup();
    act(() => result.current.playAt(0));
    expect(result.current.board[0]).toBe('X');
    expect(result.current.current).toBe('O');
    act(() => result.current.playAt(4));
    expect(result.current.board[4]).toBe('O');
    expect(result.current.current).toBe('X');
  });

  it('ignores clicks on occupied cells and after game over', () => {
    const { result } = setup();
    act(() => result.current.playAt(0));
    act(() => result.current.playAt(0)); // occupied — no change
    expect(result.current.board.filter((c) => c !== null)).toHaveLength(1);

    // X wins with 0,1,2
    act(() => result.current.playAt(3));
    act(() => result.current.playAt(1));
    act(() => result.current.playAt(4));
    act(() => result.current.playAt(2));
    expect(result.current.status).toBe('won');
    const boardAfterWin = result.current.board;
    act(() => result.current.playAt(5)); // game over — no change
    expect(result.current.board).toBe(boardAfterWin);
  });

  it('increments score exactly once for a win', () => {
    const { result } = setup();
    act(() => result.current.playAt(0));
    act(() => result.current.playAt(3));
    act(() => result.current.playAt(1));
    act(() => result.current.playAt(4));
    act(() => result.current.playAt(2));
    expect(result.current.status).toBe('won');
    expect(result.current.winner).toBe('X');
    expect(result.current.score).toEqual({ x: 1, o: 0, draw: 0 });
    expect(result.current.winLine).toEqual([0, 1, 2]);
  });

  it('increments score exactly once for a draw', () => {
    const { result } = setup();
    const sequence = [0, 1, 2, 4, 3, 6, 7, 5, 8];
    for (const index of sequence) act(() => result.current.playAt(index));
    expect(result.current.status).toBe('draw');
    expect(result.current.score).toEqual({ x: 0, o: 0, draw: 1 });
  });

  it('fires exactly one AI move per human turn under StrictMode', () => {
    const { result } = setup();
    act(() => result.current.setMode('cpu'));
    act(() => result.current.playAt(0)); // human X
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.board.filter((c) => c === 'O')).toHaveLength(1);
    expect(result.current.current).toBe('X'); // turn returned to human
    // second human move → exactly one more AI move
    // hard AI took the center (4) in response to X@0, so play a free cell
    act(() => result.current.playAt(8));
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.board.filter((c) => c === 'O')).toHaveLength(2);
  });

  it('ignores a pending AI move after New Round resets the board', () => {
    const { result } = setup();
    act(() => result.current.setMode('cpu'));
    act(() => result.current.playAt(0)); // schedules the AI timer
    act(() => result.current.newRound());
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.board.every((c) => c === null)).toBe(true);
    expect(result.current.current).toBe('X');
  });

  it('resets score and board when mode changes without a stray AI move', () => {
    const { result } = setup();
    // score one win in 2p
    const sequence = [0, 3, 1, 4, 2];
    for (const index of sequence) act(() => result.current.playAt(index));
    expect(result.current.score.x).toBe(1);

    act(() => result.current.setMode('cpu'));
    expect(result.current.score).toEqual({ x: 0, o: 0, draw: 0 });
    expect(result.current.board.every((c) => c === null)).toBe(true);

    act(() => result.current.playAt(0)); // schedules AI
    act(() => result.current.setDifficulty('easy')); // resets board and must cancel it
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.board.filter((c) => c !== null)).toHaveLength(0); // reset, no stray AI move
  });

  it('resetScores zeroes only the tally', () => {
    const { result } = setup();
    const sequence = [0, 3, 1, 4, 2];
    for (const index of sequence) act(() => result.current.playAt(index));
    expect(result.current.score).toEqual({ x: 1, o: 0, draw: 0 });
    const boardBefore = result.current.board;
    act(() => result.current.resetScores());
    expect(result.current.score).toEqual({ x: 0, o: 0, draw: 0 });
    expect(result.current.board).toBe(boardBefore);
    expect(result.current.status).toBe('won');
  });

  it('newRound keeps the score but resets the board', () => {
    const { result } = setup();
    const sequence = [0, 3, 1, 4, 2];
    for (const index of sequence) act(() => result.current.playAt(index));
    expect(result.current.score.x).toBe(1);
    act(() => result.current.newRound());
    expect(result.current.score).toEqual({ x: 1, o: 0, draw: 0 });
    expect(result.current.board.every((c) => c === null)).toBe(true);
    expect(result.current.current).toBe('X');
    expect(result.current.winLine).toBeNull();
  });
});

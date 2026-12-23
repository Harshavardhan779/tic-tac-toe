export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];
export type GameMode = '2p' | 'cpu';
export type Difficulty = 'easy' | 'hard';
export type GameStatus = 'playing' | 'won' | 'draw';
export type WinLine = [number, number, number] | null;

export interface Score {
  x: number;
  o: number;
  draw: number;
}

export interface MoveResult {
  board: Board;
  winLine: WinLine;
  status: GameStatus;
}

export const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

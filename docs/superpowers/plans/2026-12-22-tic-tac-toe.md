# Tic-Tac-Toe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based tic-tac-toe game (React + Vite + TypeScript) with two-player and vs-computer modes, an unbeatable Hard AI, cross-round scoring, and a polished responsive UI.

**Architecture:** All game rules live in a framework-free TypeScript module (`src/game/logic.ts`, `src/game/minimax.ts`) as pure functions; all React state lives in one `useGame` hook; components are thin views over the hook. This keeps the riskiest logic (minimax) directly unit-testable.

**Tech Stack:** React 19, Vite 6, TypeScript 5 (strict), Vitest 3 + @testing-library/react + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-18-tic-tac-toe-design.md` — the plan argues from the spec; executors read both.

## Global Constraints

- All npm commands run as `npm.cmd` (Windows). Never `npm`.
- TypeScript strict mode; no `any`.
- No runtime dependencies beyond `react` and `react-dom`. Dev deps limited to: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `@testing-library/react`, `jsdom`.
- X always starts every round.
- In cpu mode the human is X, the computer is O, AI delay is 300 ms.
- Changing mode or difficulty resets board AND score; New Round resets board only (score persists).
- Invalid moves (occupied cell, out of range, game over) must leave state unchanged — no exceptions thrown.
- Never write "TBD", "TODO", or "handle edge cases" — every step carries its code.

## Review Focus

Failure modes the spec implies that are most likely to bite a user; each has a pinned test in the task that owns the code.

1. **React StrictMode double-invokes effects in dev → two computer moves per turn** (the human sees X move, then two O marks). Pinned in Task 4: `fires exactly one AI move per human turn under StrictMode`.
2. **A pending AI timer fires after New Round or a mode change → a stray O mark appears on the fresh board.** Pinned in Task 4: `ignores a pending AI move after New Round resets the board` and `resets score and board when mode changes without a stray AI move`.
3. **Score double-counts on re-render or game end (win/draw counted twice).** Pinned in Task 4: `increments score exactly once for a win` and `increments score exactly once for a draw` (run under StrictMode).
4. **Hard AI is beatable from some opening.** Pinned in Task 3: `hard AI never loses from any opening against optimal X` and `hard AI never loses to a random opponent over 500 games`.
5. **Layout breaks at phone widths (375 px).** Pinned in Task 6: manual browser check at 375 px viewport — board fully visible, no horizontal scroll, controls tappable.

---

### Task 1: Project scaffold and test tooling

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/vite-env.d.ts`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/smoke.test.ts`
- Note: the directory is non-empty (`docs/`, `.git/`), so files are written directly instead of using `npm.cmd create vite`, which refuses non-empty directories.

**Interfaces:**
- Consumes: nothing.
- Produces: runnable dev server (`npm.cmd run dev`), passing test runner (`npm.cmd test`), strict TS build (`npm.cmd run build`). All later tasks add files under `src/`.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "tic-tac-toe",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^26.0.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}
```

- [ ] **Step 2: Write `vite.config.ts`**

```ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
});
```

- [ ] **Step 3: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 4: Write `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tic-Tac-Toe</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Write `src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 6: Write `src/main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 7: Write placeholder `src/App.tsx`** (Task 5 replaces it)

```tsx
export default function App() {
  return <main className="app">Tic-Tac-Toe</main>;
}
```

- [ ] **Step 8: Write placeholder `src/index.css`** (Task 6 replaces it)

```css
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
```

- [ ] **Step 9: Write `src/smoke.test.ts`**

```ts
import { describe, expect, it } from 'vitest';

describe('tooling', () => {
  it('runs vitest', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 10: Install dependencies**

Run: `npm.cmd install`
Expected: completes with no errors; `node_modules` exists.

- [ ] **Step 11: Run tests**

Run: `npm.cmd test`
Expected: 1 passed (`tooling > runs vitest`).

- [ ] **Step 12: Verify the build**

Run: `npm.cmd run build`
Expected: `tsc` passes with no errors, Vite emits `dist/`.

- [ ] **Step 13: Verify the dev server**

Run (background): `npm.cmd run dev`
Expected: server starts on `http://localhost:5173`; opening it shows "Tic-Tac-Toe" with no console errors. Stop the server after checking.

- [ ] **Step 14: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS project with Vitest"
```

---

### Task 2: Game types and core rules (TDD)

**Files:**
- Create: `src/game/types.ts`, `src/game/logic.ts`
- Test: `src/game/logic.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces (all later tasks rely on these exact names):
  - `types.ts`: `Player = 'X' | 'O'`, `Cell = Player | null`, `Board = Cell[]`, `GameMode = '2p' | 'cpu'`, `Difficulty = 'easy' | 'hard'`, `GameStatus = 'playing' | 'won' | 'draw'`, `WinLine = [number, number, number] | null`, `Score = { x: number; o: number; draw: number }`, `MoveResult = { board: Board; winLine: WinLine; status: GameStatus }`, `WIN_LINES: [number, number, number][]` (8 lines).
  - `logic.ts`: `emptyBoard(): Board`, `checkWinner(board: Board): WinLine`, `isDraw(board: Board): boolean`, `applyMove(board: Board, index: number, player: Player): MoveResult`.

- [ ] **Step 1: Write the failing test `src/game/logic.test.ts`**

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm.cmd test`
Expected: FAIL — `./logic` module not found (or `./types` not found).

- [ ] **Step 3: Write `src/game/types.ts`**

```ts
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
```

- [ ] **Step 4: Write `src/game/logic.ts`**

```ts
import type { Board, GameStatus, MoveResult, Player, WinLine } from './types';
import { WIN_LINES } from './types';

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
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm.cmd test`
Expected: PASS — all tests in `src/game/logic.test.ts`.

- [ ] **Step 6: Commit**

```bash
git add src/game
git commit -m "feat: game types and core rules (applyMove, checkWinner, isDraw)"
```

---

### Task 3: AI — minimax and chooseAIMove (TDD)

**Files:**
- Create: `src/game/minimax.ts`
- Modify: `src/game/logic.ts` (append `chooseAIMove`)
- Test: `src/game/ai.test.ts`

**Interfaces:**
- Consumes: `checkWinner(board)` from Task 2.
- Produces:
  - `minimax.ts`: `bestMove(board: Board, ai: Player): number` — index of the optimal move for `ai` (ties → lowest index); returns `-1` if no empty cell.
  - `logic.ts` adds: `chooseAIMove(board: Board, difficulty: Difficulty): number` — random valid cell for `'easy'`, `bestMove(board, 'O')` for `'hard'`, `-1` on a full board.
- Note: `logic.ts` imports `bestMove` from `minimax.ts` while `minimax.ts` imports `checkWinner` from `logic.ts`. This module cycle is safe here: both are function declarations resolved at call time, never at module-evaluation time. Do not convert them to const arrow functions.

- [ ] **Step 1: Write the failing test `src/game/ai.test.ts`**

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm.cmd test`
Expected: FAIL — `bestMove` not exported from `./minimax` (module not found).

- [ ] **Step 3: Write `src/game/minimax.ts`**

```ts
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
```

- [ ] **Step 4: Append `chooseAIMove` to `src/game/logic.ts`**

```ts
import type { Board, Difficulty, MoveResult, Player, WinLine } from './types';
import { WIN_LINES } from './types';
import { bestMove } from './minimax';
```

(add `bestMove` to the existing import list at the top of `logic.ts`), then append at the end of the file:

```ts
export function chooseAIMove(board: Board, difficulty: Difficulty): number {
  const options = board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
  if (options.length === 0) return -1;
  if (difficulty === 'easy') {
    return options[Math.floor(Math.random() * options.length)];
  }
  return bestMove(board, 'O');
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm.cmd test`
Expected: PASS — all tests in `src/game/ai.test.ts` and `src/game/logic.test.ts`.

- [ ] **Step 6: Commit**

```bash
git add src/game
git commit -m "feat: minimax AI with easy/hard difficulty"
```

---

### Task 4: `useGame` hook (TDD)

**Files:**
- Create: `src/hooks/useGame.ts`, `src/hooks/useGame.test.tsx`

**Interfaces:**
- Consumes: `applyMove`, `chooseAIMove`, `emptyBoard` (Task 2/3), types (Task 2).
- Produces — the exact API every component in Task 5 uses:

```ts
interface UseGameResult {
  board: Board;                    // 9 cells
  mode: GameMode;                  // '2p' | 'cpu'
  difficulty: Difficulty;          // 'easy' | 'hard'
  current: Player;                 // whose turn
  status: GameStatus;              // 'playing' | 'won' | 'draw'
  winLine: WinLine;                // strike-through line or null
  winner: Player | null;           // derived: winner when status === 'won'
  score: Score;                    // { x, o, draw }
  playAt(index: number): void;     // human click
  newRound(): void;                // reset board, keep score
  setMode(mode: GameMode): void;   // reset board + score
  setDifficulty(d: Difficulty): void; // reset board + score
  resetScores(): void;             // zero the tally only
}
function useGame(): UseGameResult;
```

- [ ] **Step 1: Write the failing test `src/hooks/useGame.test.tsx`**

```tsx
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
    // second human move → exactly one more AI move (cell 8, not 4: hard AI answers X@0 with center 4)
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
    act(() => result.current.setDifficulty('easy')); // must cancel it
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.board.filter((c) => c !== null)).toHaveLength(0); // setDifficulty reset the board; a stray AI move would make this >0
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

  it('resetScores zeroes only the tally', () => {
    const { result } = setup();
    const sequence = [0, 3, 1, 4, 2];
    for (const index of sequence) act(() => result.current.playAt(index));
    expect(result.current.score.x).toBe(1);
    const boardBefore = result.current.board;
    act(() => result.current.resetScores());
    expect(result.current.score).toEqual({ x: 0, o: 0, draw: 0 });
    expect(result.current.board).toBe(boardBefore);
    expect(result.current.status).toBe('won');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm.cmd test`
Expected: FAIL — `./useGame` module not found.

- [ ] **Step 3: Write `src/hooks/useGame.ts`**

```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { applyMove, chooseAIMove, emptyBoard } from '../game/logic';
import type {
  Board,
  Difficulty,
  GameMode,
  GameStatus,
  Player,
  Score,
  WinLine,
} from '../game/types';

const AI_DELAY_MS = 300;

export function useGame() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [mode, setModeState] = useState<GameMode>('2p');
  const [difficulty, setDifficultyState] = useState<Difficulty>('hard');
  const [current, setCurrent] = useState<Player>('X');
  const [status, setStatus] = useState<GameStatus>('playing');
  const [winLine, setWinLine] = useState<WinLine>(null);
  const [score, setScore] = useState<Score>({ x: 0, o: 0, draw: 0 });

  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAiTimer = useCallback(() => {
    if (aiTimer.current !== null) {
      clearTimeout(aiTimer.current);
      aiTimer.current = null;
    }
  }, []);

  const newRound = useCallback(() => {
    clearAiTimer();
    setBoard(emptyBoard());
    setCurrent('X');
    setStatus('playing');
    setWinLine(null);
  }, [clearAiTimer]);

  // Pure w.r.t. React: reads `board` from closure, never mutates state in updaters,
  // so StrictMode's double-invocation cannot double-count a score.
  const commitMove = useCallback(
    (index: number, player: Player) => {
      const result = applyMove(board, index, player);
      if (result.board === board) return; // invalid move: leave everything unchanged
      setBoard(result.board);
      setWinLine(result.winLine);
      setStatus(result.status);
      if (result.status === 'won') {
        setScore((s) => (player === 'X' ? { ...s, x: s.x + 1 } : { ...s, o: s.o + 1 }));
      } else if (result.status === 'draw') {
        setScore((s) => ({ ...s, draw: s.draw + 1 }));
      } else {
        setCurrent(player === 'X' ? 'O' : 'X');
      }
    },
    [board],
  );

  const playAt = useCallback(
    (index: number) => {
      if (status !== 'playing') return;
      if (mode === 'cpu' && current !== 'X') return; // only the human clicks in cpu mode
      commitMove(index, current);
    },
    [status, mode, current, commitMove],
  );

  // AI turn: one timer per turn. StrictMode mounts twice in dev — the cleanup
  // clears the first timer, so exactly one AI move is ever scheduled.
  useEffect(() => {
    if (mode !== 'cpu' || current !== 'O' || status !== 'playing') return;
    const timer = setTimeout(() => {
      const move = chooseAIMove(board, difficulty);
      if (move >= 0) commitMove(move, 'O');
    }, AI_DELAY_MS);
    aiTimer.current = timer;
    return () => {
      clearTimeout(timer);
      if (aiTimer.current === timer) aiTimer.current = null;
    };
  }, [mode, current, status, board, difficulty, commitMove]);

  const setMode = useCallback(
    (next: GameMode) => {
      newRound();
      setModeState(next);
      setScore({ x: 0, o: 0, draw: 0 });
    },
    [newRound],
  );

  const setDifficulty = useCallback(
    (next: Difficulty) => {
      newRound();
      setDifficultyState(next);
      setScore({ x: 0, o: 0, draw: 0 });
    },
    [newRound],
  );

  const resetScores = useCallback(() => setScore({ x: 0, o: 0, draw: 0 }), []);

  const winner = status === 'won' && winLine !== null ? board[winLine[0]] : null;

  return {
    board,
    mode,
    difficulty,
    current,
    status,
    winLine,
    winner,
    score,
    playAt,
    newRound,
    setMode,
    setDifficulty,
    resetScores,
  };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm.cmd test`
Expected: PASS — all 10 `useGame` tests plus all Task 2/3 tests.

- [ ] **Step 5: Commit**

```bash
git add src/hooks
git commit -m "feat: useGame hook with turn flow, scoring, and guarded AI effect"
```

---

### Task 5: Components and App wiring

**Files:**
- Create: `src/components/Cell.tsx`, `src/components/Board.tsx`, `src/components/ModeSelector.tsx`, `src/components/ScoreBoard.tsx`, `src/components/StatusBar.tsx`
- Modify: `src/App.tsx` (replace Task 1 placeholder)

**Interfaces:**
- Consumes: `useGame` (Task 4 API), types (Task 2).
- Produces: the complete interactive UI; visual styling is Task 6's job (class names used here are finalized there).

- [ ] **Step 1: Write `src/components/Cell.tsx`**

```tsx
import type { Player } from '../game/types';

interface CellProps {
  index: number;
  value: Player | null;
  winning: boolean;
  disabled: boolean;
  onClick: (index: number) => void;
}

export function Cell({ index, value, winning, disabled, onClick }: CellProps) {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return (
    <button
      type="button"
      className={`cell${value ? ` cell-${value.toLowerCase()}` : ''}${winning ? ' cell-win' : ''}`}
      disabled={disabled || value !== null}
      aria-label={`Row ${row} column ${col}${value ? `, ${value}` : ', empty'}`}
      onClick={() => onClick(index)}
    >
      {value !== null && <span className="mark">{value}</span>}
    </button>
  );
}
```

- [ ] **Step 2: Write `src/components/Board.tsx`**

```tsx
import type { Board as BoardType, WinLine } from '../game/types';
import { Cell } from './Cell';

interface BoardProps {
  board: BoardType;
  winLine: WinLine;
  disabled: boolean;
  onCellClick: (index: number) => void;
}

function WinStrike({ winLine }: { winLine: NonNullable<WinLine> }) {
  const [a, , c] = winLine;
  const r1 = Math.floor(a / 3);
  const c1 = a % 3;
  const r2 = Math.floor(c / 3);
  const c2 = c % 3;
  const angle = (Math.atan2(r2 - r1, c2 - c1) * 180) / Math.PI;
  const length = Math.hypot(c2 - c1, r2 - r1) * (100 / 3);
  const left = ((c1 + c2) / 2 + 0.5) * (100 / 3);
  const top = ((r1 + r2) / 2 + 0.5) * (100 / 3);
  return (
    <span
      className="win-strike"
      aria-hidden="true"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${length}%`,
        transform: `translate(-50%, -50%) rotate(${angle}deg)`,
      }}
    />
  );
}

export function Board({ board, winLine, disabled, onCellClick }: BoardProps) {
  return (
    <div className="board" role="group" aria-label="Tic-tac-toe board">
      {board.map((value, index) => (
        <Cell
          key={index}
          index={index}
          value={value}
          winning={winLine !== null && winLine.includes(index)}
          disabled={disabled}
          onClick={onCellClick}
        />
      ))}
      {winLine !== null && <WinStrike winLine={winLine} />}
    </div>
  );
}
```

- [ ] **Step 3: Write `src/components/ModeSelector.tsx`**

```tsx
import type { Difficulty, GameMode } from '../game/types';

interface ModeSelectorProps {
  mode: GameMode;
  difficulty: Difficulty;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

export function ModeSelector({ mode, difficulty, onModeChange, onDifficultyChange }: ModeSelectorProps) {
  return (
    <div className="controls">
      <div className="segmented" role="group" aria-label="Game mode">
        <button
          type="button"
          className={mode === '2p' ? 'seg active' : 'seg'}
          aria-pressed={mode === '2p'}
          onClick={() => onModeChange('2p')}
        >
          Two Players
        </button>
        <button
          type="button"
          className={mode === 'cpu' ? 'seg active' : 'seg'}
          aria-pressed={mode === 'cpu'}
          onClick={() => onModeChange('cpu')}
        >
          vs Computer
        </button>
      </div>
      {mode === 'cpu' && (
        <div className="segmented" role="group" aria-label="Difficulty">
          <button
            type="button"
            className={difficulty === 'easy' ? 'seg active' : 'seg'}
            aria-pressed={difficulty === 'easy'}
            onClick={() => onDifficultyChange('easy')}
          >
            Easy
          </button>
          <button
            type="button"
            className={difficulty === 'hard' ? 'seg active' : 'seg'}
            aria-pressed={difficulty === 'hard'}
            onClick={() => onDifficultyChange('hard')}
          >
            Hard
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Write `src/components/ScoreBoard.tsx`**

```tsx
import type { Score } from '../game/types';

interface ScoreBoardProps {
  score: Score;
  onResetScores: () => void;
}

export function ScoreBoard({ score, onResetScores }: ScoreBoardProps) {
  return (
    <div className="scoreboard" aria-label="Score">
      <span className="score score-x">X: {score.x}</span>
      <span className="score score-o">O: {score.o}</span>
      <span className="score score-draw">Draws: {score.draw}</span>
      <button type="button" className="btn-ghost" onClick={onResetScores}>
        Reset scores
      </button>
    </div>
  );
}
```

- [ ] **Step 5: Write `src/components/StatusBar.tsx`**

```tsx
import type { GameStatus, Player } from '../game/types';

interface StatusBarProps {
  status: GameStatus;
  current: Player;
  winner: Player | null;
  onNewRound: () => void;
}

export function StatusBar({ status, current, winner, onNewRound }: StatusBarProps) {
  let message: string;
  if (status === 'won') message = `${winner} wins!`;
  else if (status === 'draw') message = "It's a draw";
  else message = `${current}'s turn`;

  return (
    <div className="status" aria-live="polite">
      <span className={`status-text status-${status}`}>{message}</span>
      {status !== 'playing' && (
        <button type="button" className="btn-primary" onClick={onNewRound}>
          New Round
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Replace `src/App.tsx`**

```tsx
import { Board } from './components/Board';
import { ModeSelector } from './components/ModeSelector';
import { ScoreBoard } from './components/ScoreBoard';
import { StatusBar } from './components/StatusBar';
import { useGame } from './hooks/useGame';

export default function App() {
  const game = useGame();
  const boardDisabled = game.status !== 'playing' || (game.mode === 'cpu' && game.current === 'O');

  return (
    <main className="app">
      <h1>Tic-Tac-Toe</h1>
      <ModeSelector
        mode={game.mode}
        difficulty={game.difficulty}
        onModeChange={game.setMode}
        onDifficultyChange={game.setDifficulty}
      />
      <ScoreBoard score={game.score} onResetScores={game.resetScores} />
      <StatusBar
        status={game.status}
        current={game.current}
        winner={game.winner}
        onNewRound={game.newRound}
      />
      <Board
        board={game.board}
        winLine={game.winLine}
        disabled={boardDisabled}
        onCellClick={game.playAt}
      />
      <p className="hint">
        {game.mode === 'cpu'
          ? `You are X — difficulty: ${game.difficulty}`
          : 'Two players — take turns on one screen'}
      </p>
    </main>
  );
}
```

- [ ] **Step 7: Verify types compile and tests still pass**

Run: `npm.cmd run build`
Expected: `tsc` passes with no errors.

Run: `npm.cmd test`
Expected: all tests pass.

- [ ] **Step 8: Manual verification**

Run (background): `npm.cmd run dev`
Open `http://localhost:5173` and check:
- 2p mode: clicks alternate X/O; winning line highlights the three cells and shows the strike-through; status shows "X wins!" with New Round; New Round keeps the score and clears the board.
- Mode switch to vs Computer: score resets; clicking cells while O "thinks" does nothing; exactly one O appears after ~300 ms per human move.
- ScoreBoard "Reset scores" zeroes the tally without touching the board.
- Occupied cells and cells after game over are not clickable.
Stop the server when done.

- [ ] **Step 9: Commit**

```bash
git add src
git commit -m "feat: UI components and App wiring"
```

---

### Task 6: Styling, animations, responsiveness

**Files:**
- Modify: `src/index.css` (replace Task 1 placeholder)

**Interfaces:**
- Consumes: class names emitted in Task 5: `.app`, `.controls`, `.segmented`, `.seg`, `.seg.active`, `.scoreboard`, `.score`, `.btn-ghost`, `.btn-primary`, `.status`, `.status-text`, `.status-playing/won/draw`, `.board`, `.cell`, `.cell-x`, `.cell-o`, `.cell-win`, `.mark`, `.win-strike`, `.hint`.
- Produces: the finished visual design (no new classes needed).

- [ ] **Step 1: Replace `src/index.css` with the full stylesheet**

```css
:root {
  --bg: #f6f7fb;
  --surface: #ffffff;
  --ink: #1f2430;
  --muted: #6b7280;
  --accent: #4f46e5;
  --accent-soft: #eef2ff;
  --x-color: #4f46e5;
  --o-color: #ec4899;
  --line: #e5e7eb;
  --win: #22c55e;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.app {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
}

h1 {
  margin: 0;
  font-size: clamp(1.5rem, 5vw, 2.25rem);
  letter-spacing: -0.02em;
}

/* --- Controls --- */
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.segmented {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 0.25rem;
  gap: 0.25rem;
}

.seg {
  border: none;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.9rem;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.seg:hover {
  color: var(--ink);
}

.seg.active {
  background: var(--accent);
  color: #fff;
}

/* --- Score --- */
.scoreboard {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 0.5rem 0.9rem;
  font-size: 0.95rem;
}

.score-x { color: var(--x-color); font-weight: 600; }
.score-o { color: var(--o-color); font-weight: 600; }
.score-draw { color: var(--muted); font-weight: 600; }

.btn-ghost {
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.6rem;
  border-radius: 8px;
  cursor: pointer;
}

.btn-ghost:hover { color: var(--ink); border-color: var(--muted); }

.btn-primary {
  border: none;
  background: var(--accent);
  color: #fff;
  font: inherit;
  font-size: 0.95rem;
  padding: 0.5rem 1.2rem;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.btn-primary:hover { filter: brightness(1.1); }
.btn-primary:active { transform: scale(0.96); }

/* --- Status --- */
.status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.5rem;
}

.status-text {
  font-size: 1.1rem;
  font-weight: 600;
}

.status-won { color: var(--win); }
.status-draw { color: var(--muted); }

/* --- Board --- */
.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  width: min(90vw, 420px);
  aspect-ratio: 1;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 0.5rem;
  box-shadow: 0 10px 30px rgba(31, 36, 48, 0.08);
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  font-size: clamp(2rem, 10vw, 3.5rem);
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease;
}

.cell:hover:not(:disabled) {
  background: var(--accent-soft);
  transform: scale(1.03);
}

.cell:disabled {
  cursor: default;
}

.cell-x .mark { color: var(--x-color); }
.cell-o .mark { color: var(--o-color); }

.cell-win {
  background: #dcfce7;
  border-color: var(--win);
}

.mark {
  display: inline-block;
  animation: mark-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes mark-in {
  from { transform: scale(0); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.win-strike {
  position: absolute;
  height: 6px;
  border-radius: 3px;
  background: var(--win);
  transform-origin: center;
  animation: strike-in 0.35s ease-out;
  pointer-events: none;
}

@keyframes strike-in {
  from { opacity: 0; clip-path: inset(0 100% 0 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
}

/* --- Mobile --- */
@media (max-width: 420px) {
  .board {
    width: min(94vw, 420px);
    gap: 0.4rem;
    padding: 0.4rem;
  }

  .scoreboard { gap: 0.5rem; font-size: 0.85rem; padding: 0.4rem 0.6rem; }
  .seg { padding: 0.35rem 0.7rem; font-size: 0.85rem; }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

- [ ] **Step 2: Verify build and tests still pass**

Run: `npm.cmd run build && npm.cmd test` (run as two separate commands)
Expected: no errors, all tests pass.

- [ ] **Step 3: Manual verification — desktop and mobile widths**

Run (background): `npm.cmd run dev`
Open `http://localhost:5173` and check:
- Marks animate in on placement; hover scales cells; winning cells get the green highlight and the animated strike-through spans exactly the three cells (verify all orientations: row, column, both diagonals — play quick 2p games).
- **Phone width:** resize the browser to 375 × 667 (or DevTools device mode). The board is fully visible with no horizontal scroll, controls and buttons are tappable, text is readable.
- With OS "reduce motion" enabled (or DevTools rendering emulation), animations are off.
Stop the server when done.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat: visual design, animations, and responsive layout"
```

---

### Task 7: Final verification

**Files:** none created — verification only; fixes, if needed, go with their owning task's file.

**Interfaces:**
- Consumes: everything from Tasks 1–6.
- Produces: a green, buildable, playable game.

- [ ] **Step 1: Run the full test suite**

Run: `npm.cmd test`
Expected: 100% pass — includes `logic.test.ts`, `ai.test.ts`, `useGame.test.tsx`.

- [ ] **Step 2: Run the production build**

Run: `npm.cmd run build`
Expected: `tsc` clean, `dist/` emitted with no errors or warnings.

- [ ] **Step 3: Final end-to-end manual pass**

Run (background): `npm.cmd run dev`
Play through the full checklist on `http://localhost:5173`:
- Win a game in 2p (try each of the 8 winning lines at least once across games) — strike-through correct each time.
- Draw a game — status shows "It's a draw", draw score +1.
- vs Computer on Easy — game completes, computer never crashes.
- vs Computer on Hard — play 3 full games; the computer should never lose (a draw or computer win every time).
- Switch mode and difficulty repeatedly mid-session — score/board reset cleanly, no stray marks ever appear.
- Reset scores button works; New Round works after both win and draw.
- 375 px viewport: no horizontal scroll, everything usable.
Stop the server when done.

- [ ] **Step 4: Commit any fixes (if any were needed)**

```bash
git add -A
git commit -m "fix: issues found in final verification"
```

(If no fixes were needed, skip this step.)

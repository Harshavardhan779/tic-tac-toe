# Tic-Tac-Toe — Design Spec

**Date:** 2026-12-18
**Status:** Approved design, pending spec review

## 1. Overview

A browser-based tic-tac-toe game built from scratch in `D:\Pr` as a React + Vite + TypeScript project. Supports two modes — two players on one screen, and playing against a computer opponent with Easy or Hard difficulty — plus a running score across rounds, a winning-line highlight, and a clean-but-lively visual style with a responsive mobile layout.

**Success criteria:**

- `npm.cmd run dev` starts the game; it is fully playable in both modes.
- The Hard AI (minimax) is unbeatable: it never loses from any opening.
- The layout looks good at desktop and mobile widths.
- All npm commands run as `npm.cmd` (Windows).

## 2. Approach

Pure React state + a framework-free logic module.

- All game rules live in plain TypeScript functions with no React imports: `applyMove`, `checkWinner`, `isDraw`, `chooseAIMove`.
- React state lives in a single `useGame` hook.
- Rationale: the project's real risk is AI correctness, so the interesting logic must be directly unit-testable with Vitest.

Rejected alternatives: `useReducer` + Context (ceremony not justified at this size); Zustand (unnecessary dependency).

## 3. Project Structure

```
D:\Pr
├─ index.html
├─ package.json / vite.config.ts / tsconfig.json
├─ src/
│  ├─ main.tsx            # mount
│  ├─ App.tsx             # layout: header, mode selector, score, board, status
│  ├─ game/
│  │  ├─ logic.ts         # pure: applyMove, checkWinner, isDraw, chooseAIMove
│  │  ├─ minimax.ts       # perfect-play search (used by logic.ts)
│  │  └─ types.ts         # Player, Board, GameResult, GameMode, Difficulty
│  ├─ hooks/useGame.ts    # all React state + turn flow + AI effect
│  └─ components/
│     ├─ ModeSelector.tsx # 2P / vs Computer, + Easy/Hard when computer
│     ├─ Board.tsx        # 3×3 grid, strike-through overlay for win line
│     ├─ Cell.tsx         # mark, hover, disabled after game over
│     ├─ ScoreBoard.tsx   # X wins / O wins / draws + reset
│     └─ StatusBar.tsx    # whose turn / winner / draw, New Round button
└─ src/game/logic.test.ts # Vitest
```

## 4. State and Data Flow

`useGame` owns:

| State        | Type / Values                                |
|--------------|----------------------------------------------|
| `board`      | `Player[]` — 9 cells (`'X' | 'O' | null`)   |
| `mode`       | `'2p' | 'cpu'`                              |
| `difficulty` | `'easy' | 'hard'`                            |
| `current`    | `'X' | 'O'` — whose turn                    |
| `status`     | `'playing' | 'won' | 'draw'`                |
| `winLine`    | `[number, number, number] | null` — strike-through |
| `score`      | `{ x: number; o: number; draw: number }`     |

Flow: clicking a cell calls `applyMove` → returns new board + `winLine` → status updated → on game end the score increments. **New Round** clears the board and `winLine` (X always starts) but keeps the score. Changing mode or difficulty resets everything, including the score.

X always moves first. In 2p mode both players click; in cpu mode the human is X and the computer is O.

## 5. AI

After each human move in cpu mode, a `useEffect` sees `current === 'O' && status === 'playing'` and calls `chooseAIMove(board, difficulty)` after a ~300 ms delay so the move feels deliberate. The effect is guarded so it fires exactly once per turn.

- **Easy:** uniform random choice among valid empty cells.
- **Hard:** minimax with memoization over board states. The AI plays O and always takes a win or forces a draw.

## 6. Error Handling

- Cell clicks are only accepted when `status === 'playing'` and the cell is empty; `applyMove` returns the input state unchanged for any invalid move (no exceptions).
- No async operations, no network, no external data — nothing else can fail.
- AI selection is always from the set of valid moves, so it can never produce an illegal board.

## 7. Testing

Vitest unit tests against `logic.ts`:

1. Win detection for all 8 winning lines.
2. Draw detection on a full board with no winner.
3. Invalid-move rejection (occupied cell, game already over).
4. **Unbeatability:** simulate Hard AI from every possible opening; assert it never loses.
5. `chooseAIMove` on Easy always returns a valid empty cell.

UI behavior (mode switching, score updates, animations, responsiveness) verified manually in the browser at desktop and mobile widths.

## 8. Commands

```
npm.cmd create vite . --template react-ts   # scaffold
npm.cmd install
npm.cmd install -D vitest
npm.cmd run dev      # play
npm.cmd test         # unit tests
```

## 9. Visual Style

Clean-but-lively: restrained color palette, generous whitespace, subtle hover states, tasteful mark/reveal animations, and a strike-through line on the winning cells. Fully responsive — usable at phone widths (board scales down, controls stack).

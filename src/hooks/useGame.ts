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

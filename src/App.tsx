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

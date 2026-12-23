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

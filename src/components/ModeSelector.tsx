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

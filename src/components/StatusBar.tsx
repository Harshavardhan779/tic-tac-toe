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

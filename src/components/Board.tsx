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

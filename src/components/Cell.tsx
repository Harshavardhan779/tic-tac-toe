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

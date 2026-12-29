import type { CSSProperties } from 'react';
import css from './blocks.module.css';

// Flights, hotel, food, visas: ocean teal, light teal, deep ocean, middle teal. The same colours as the dots beside the names.
const COLOR = [1, 3, 0, 2];
const QUIET = [0.62, 0.9, 0.4, 0.24];

/**
 * Four blocks of thick frosted glass on a round pale plate. `parts`: the four amounts; the largest stands full height, the others in proportion,
 * so the heights can be compared. Without amounts: four quiet blocks of different heights. Only decoration: the names and percentages stand beside it as text.
 */
export default function Blocks({ parts }: { parts: number[] | null }) {
  const most = parts ? Math.max(...parts) : 0;
  return (
    <div className={css.blocks}>
      <i className={css.plate} />
      {COLOR.map((color, i) => (
        <div key={i} className={css.block} data-c={color} data-at={i} style={{ '--h': most > 0 ? Math.max(parts![i], 0) / most : QUIET[i] } as CSSProperties}>
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}

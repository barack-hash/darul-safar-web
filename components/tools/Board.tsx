import type { CSSProperties } from 'react';
import css from './board.module.css';

const cells = (text: string, n: number) => [...text.toUpperCase().padEnd(n).slice(0, n)];

/**
 * A departure board with split flaps. `top`: the flight number, up to 7 letters. `from`, `to` (3 letters) and `time` (5) stand on the small flaps; empty flaps stay blank.
 * A flap whose letter changes turns to the new one; while `busy`, a wave runs over all of them. Only decoration: the tool beside it says everything in words.
 */
export default function Board({ top = 'ET 500', from = '', to = '', time = '', busy = false }: { top?: string; from?: string; to?: string; time?: string; busy?: boolean }) {
  const flap = (letter: string, n: number) => (
    <span key={n} className={css.flap} style={{ '--n': n % 7 } as CSSProperties}>
      <b key={letter}>{letter.trim()}</b>
    </span>
  );
  return (
    <div className={css.board} data-busy={busy ? '' : undefined}>
      <div className={css.frame}>
        <div className={css.panel}>
          <div className={css.line}>{cells(top, 7).map(flap)}</div>
          <div className={`${css.line} ${css.small}`}>
            {cells(from, 3).map((l, i) => flap(l, 7 + i))}
            <i className={css.gap} />
            {cells(to, 3).map((l, i) => flap(l, 10 + i))}
            <i className={css.gap} />
            {cells(time, 5).map((l, i) => flap(l, 13 + i))}
          </div>
        </div>
      </div>
    </div>
  );
}

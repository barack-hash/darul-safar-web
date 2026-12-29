"use client";

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTurn } from '@/components/scene/turn';
import css from './coins.module.css';

type Props = { from: string; to: string; amount: number };
/** Coin 0 is the silver one, coin 1 the teal one. `at`: where each stands (0 front, 1 back). `sides`: the letters on its two faces. `turns`: how many half turns it has made. */
type State = { at: [number, number]; sides: [string[], string[]]; turns: [number, number]; hop: number };

const SLICES = Array.from({ length: 9 }, (_, i) => i);
const CHIPS = [0, 1, 2, 3, 4, 5];

/**
 * Two thick coins standing on edge, and a short stack for the amount. Only decoration: the tool beside it says everything in words.
 * Another currency: that coin turns over and shows the new letters. From and to changed over: the two coins change places.
 */
export default function Coins({ from, to, amount }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useTurn(box);
  const [s, setS] = useState<State>({ at: [0, 1], sides: [[from, from], [to, to]], turns: [0, 0], hop: 0 });
  useEffect(() => {
    setS((old) => {
      const front = old.at.indexOf(0), back = old.at.indexOf(1), shown = (c: number) => old.sides[c][old.turns[c] % 2];
      if (from === shown(front) && to === shown(back)) return old;
      if (from === shown(back) && to === shown(front)) return { ...old, at: [old.at[1], old.at[0]], hop: old.hop + 1 };
      const next: State = { ...old, sides: [[...old.sides[0]], [...old.sides[1]]], turns: [...old.turns] };
      for (const [coin, letters] of [[front, from], [back, to]] as const) {
        if (shown(coin) === letters) continue;
        next.sides[coin][(old.turns[coin] + 1) % 2] = letters;
        next.turns[coin] = old.turns[coin] + 1;
      }
      return next;
    });
  }, [from, to]);
  // one small coin for every digit of the amount: 5 is one, 100 three, 25000 five
  const stack = amount >= 1 ? Math.min(CHIPS.length, Math.floor(Math.log10(amount)) + 1) : 0;

  return (
    <div ref={box} className={css.coins}>
      <div className={css.floor}>
        {[1, 0].map((coin) => (
          <div key={coin} className={`${css.coin} ${coin ? css.teal : ''}`} data-at={s.at[coin]}>
            <i className={css.ground} />
            <div className={css.hop} data-hop={s.hop ? (s.hop % 2 ? 'a' : 'b') : undefined}>
              <div className={css.rest}>
               <div className={css.turn}>
                <div className={css.spin} style={{ '--flip': s.turns[coin] } as CSSProperties}>
                  {SLICES.map((i) => (
                    <i key={i} className={css.slice} style={{ '--i': i } as CSSProperties} />
                  ))}
                  {[0, 1].map((side) => (
                    <div key={side} className={css.face} data-side={side ? 'back' : undefined}>
                      <i className={css.metal} />
                      <span className={css.mark}>{s.sides[coin][side]}</span>
                      <i className={css.shade} />
                    </div>
                  ))}
                </div>
               </div>
              </div>
            </div>
          </div>
        ))}
        <div className={css.stack} data-n={stack}>
          <i className={css.ground} />
          {CHIPS.map((i) => (
            <i key={i} className={css.chip} style={{ '--i': i } as CSSProperties} data-off={i >= stack ? '' : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}

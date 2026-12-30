"use client";

import { useEffect, useRef } from 'react';
import css from './water.module.css';

type Scene = { state: any };
type Listener = (scene: Scene | null) => void;

// The live scene of the top picture says here when it is there and when it is gone (Crossing.tsx). Without it there is no water.
let scene: Scene | null = null;
const listeners = new Set<Listener>();
export function tellWater(now: Scene | null) {
  scene = now;
  listeners.forEach((f) => f(now));
}

/**
 * The water of the home page: the sea of the top picture runs on down the page, behind everything, and streams when the visitor scrolls (engine/water.js).
 * It is only for visitors who see the live scene of the top picture. Everybody else sees the page with its plain backgrounds: the page is complete without the water.
 * Its ground is a picture as long as the page and scrolls with it; only its waves stand fixed on the screen. Both lie behind the page, catch no click and no tap, and screen readers do not hear them.
 */
export default function Water() {
  const layer = useRef<HTMLDivElement>(null), base = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined, turn = 0;
    const start: Listener = (now) => {
      const mine = ++turn;
      stop?.();
      stop = undefined;
      if (!now || !layer.current || !base.current) return;
      import('./engine/water')
        .then(({ startWater }) => (mine === turn && layer.current && base.current ? (stop = startWater(now, layer.current, base.current)) : undefined))
        .catch(() => undefined);
    };
    listeners.add(start);
    start(scene);
    return () => {
      listeners.delete(start);
      turn++;
      stop?.();
    };
  }, []);
  return (
    <>
      {/* the ground of the water: part of the page, so it scrolls with the page */}
      <div ref={base} aria-hidden className={css.base} />
      {/* its waves: fixed on the screen */}
      <div ref={layer} aria-hidden className={css.layer} />
    </>
  );
}

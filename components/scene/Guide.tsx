"use client";

import { useEffect, useRef } from 'react';
import css from './guide.module.css';

type Scene = { state: any; on: (name: string, f: (x: any) => void) => () => void };
type Listener = (scene: Scene | null) => void;

// The live scene of the top picture says here when it is there and when it is gone (Crossing.tsx). Without it there is no guide.
let scene: Scene | null = null;
const listeners = new Set<Listener>();
export function tellGuide(now: Scene | null) {
  scene = now;
  listeners.forEach((f) => f(now));
}

/**
 * The plane of the logo guides the visitor down the home page: when they scroll, it leaves the globe and flies ahead, from stop to stop (engine/guide.js).
 * It is only for visitors who see the live scene of the top picture. Everybody else sees the page as it is, with the plane on the logo: the page is complete without the guide.
 * It lies over the page but catches no click and no tap, and screen readers do not hear it.
 */
export default function Guide() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined, turn = 0;
    const start: Listener = (now) => {
      const mine = ++turn;
      stop?.();
      stop = undefined;
      if (!now || !layer.current) return;
      // it comes after the page can be used: the scene of the top picture is already running
      import('./engine/guide')
        .then(({ startGuide }) => startGuide(now, layer.current!))
        .then((end: () => void) => (mine === turn ? (stop = end) : end()))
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
  return <div ref={layer} aria-hidden data-guide-layer className={css.layer} />;
}

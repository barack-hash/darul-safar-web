"use client";

import { useRef } from 'react';
import { useQuietStart } from './load';
import css from './sky.module.css';

/**
 * The live sky of a page that starts with a picture of the sky: the clouds drift, and the sky runs on behind the page while the visitor scrolls (engine/sky.js).
 * `form` is the id of the form the sky stays clear beside. It is only for visitors and devices that want movement (load.ts). Everybody else keeps the still picture and the plain page:
 * the page is complete without it. It lies behind the page, catches no click and no tap, and screen readers do not hear it.
 */
export default function Sky({ form }: { form: string }) {
  const layer = useRef<HTMLDivElement>(null);
  useQuietStart(layer, async (alive) => {
    const { startSky } = await import('./engine/sky');
    const box = layer.current, hero = document.querySelector<HTMLElement>('main [data-scene]'), ask = document.getElementById(form);
    if (!alive() || !box || !hero || !ask) return () => {};
    return startSky(box, hero, ask);
  });
  return <div ref={layer} aria-hidden className={css.layer} />;
}

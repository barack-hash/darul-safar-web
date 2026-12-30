"use client";

import { useRef } from 'react';
import { useQuietStart } from './load';
import css from './sky.module.css';
import water from './water.module.css';

/**
 * The live sky of a page that starts with a picture of the sky: the clouds drift, and the sky runs on behind the page while the visitor scrolls (engine/sky.js).
 * `form` is the id of the form the sky stays clear beside. It is only for visitors and devices that want movement (load.ts). Everybody else keeps the still picture and the plain page:
 * the page is complete without it. Its clouds stand fixed on the screen; what has a place on the page (the pale area round the form, the dark bottom) is a second picture that scrolls with the page.
 * Both lie behind the page, catch no click and no tap, and screen readers do not hear them.
 */
export default function Sky({ form }: { form: string }) {
  const layer = useRef<HTMLDivElement>(null), base = useRef<HTMLDivElement>(null);
  useQuietStart(layer, async (alive) => {
    const { startSky } = await import('./engine/sky');
    const box = layer.current, hero = document.querySelector<HTMLElement>('main [data-scene]'), ask = document.getElementById(form);
    if (!alive() || !box || !base.current || !hero || !ask) return () => {};
    return startSky(box, hero, ask, base.current);
  });
  return (
    <>
      {/* the sky with its clouds: fixed on the screen */}
      <div ref={layer} aria-hidden className={css.layer} />
      {/* over it the veil (the pale area round the form and the dark bottom): part of the page, so it scrolls with the page. The same kind of box as the ground of the water */}
      <div ref={base} aria-hidden className={water.base} />
    </>
  );
}

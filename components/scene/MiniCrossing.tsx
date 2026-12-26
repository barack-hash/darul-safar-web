"use client";

import { useRef, useState } from 'react';
import { useQuietStart } from './load';
import css from './mini-crossing.module.css';

export type MiniCrossingProps = {
  /** `tap` is the word on the small button, for example "Tap the water" */
  labels: { tap: string };
  className?: string;
};

/**
 * The small scene for "page not found" and for errors: the logo as a moon over the sea, now and then an aircraft, and rings where the visitor taps the water.
 * It asks the network for nothing once it is on the screen. Height: 15 to 24rem; a page can change it with the class `[--mini-h:20rem]`.
 */
export default function MiniCrossing({ labels, className = '' }: MiniCrossingProps) {
  const box = useRef<HTMLDivElement>(null), moon = useRef<HTMLSpanElement>(null), logo = useRef<HTMLImageElement>(null), scene = useRef<any>(null), turn = useRef(0);
  const [live, setLive] = useState(false);

  useQuietStart(box, async (alive) => {
    const { createScene } = await import('./engine/scene');
    if (!alive()) return () => {};
    const host = box.current!, canvas = document.createElement('canvas');
    canvas.className = css.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, logo.current);
    let api: any, gone = false;
    const end = () => {
      if (gone) return;
      gone = true;
      canvas.style.opacity = '0';
      logo.current?.removeAttribute('style');
      scene.current = null;
      setLive(false);
      setTimeout(() => { api?.destroy(); canvas.remove(); }, 450);
    };
    try {
      api = createScene(canvas, {
        host, mini: true, bare: true, open: false, rtl: getComputedStyle(host).direction === 'rtl',
        frame: () => {
          const a = moon.current!.getBoundingClientRect(), b = canvas.getBoundingClientRect();
          return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top, r: a.width / 2, wide: true };
        },
      });
    } catch {
      end();
      return () => {};
    }
    scene.current = api;
    api.on('ready', () => { canvas.style.opacity = '1'; setLive(true); });
    api.on('frame', (v: any) => {
      const home = api.state.frame, [x, y, big] = v.moon;
      if (logo.current) logo.current.style.transform = `translate(${x - home.x}px, ${y - home.y}px) scale(${big / home.r})`;
    });
    for (const bad of ['lost', 'slow', 'error']) api.on(bad, end);
    if (process.env.NODE_ENV !== 'production') (window as any).__scene = api;
    return end;
  });

  /** the button does the same as a tap on the water, each time in another place */
  const ripple = () => {
    const el = box.current!, side = [-1, 1, -0.6, 0.6][turn.current++ % 4];
    scene.current?.ripple(el.clientWidth / 2 + side * Math.min(el.clientWidth * 0.3, el.clientHeight * 0.62), el.clientHeight * 0.83);
  };

  return (
    <div ref={box} className={`on-dark ${css.box} ${className}`}>
      <picture>
        <source type="image/avif" srcSet="/scene/mini.avif" />
        <img src="/scene/mini.webp" alt="" className={css.still} />
      </picture>
      <span ref={moon} aria-hidden className={css.moon} />
      {/* the canvas of the live scene is placed here */}
      <img ref={logo} src="/scene/logo.svg" alt="" width={706} height={352} className={css.logo} />
      <button type="button" className={css.tap} disabled={!live} data-on={live || undefined} onClick={ripple}>
        <svg aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><ellipse cx="12" cy="14" rx="3" ry="1.3" /><ellipse cx="12" cy="14" rx="6.6" ry="3.2" opacity=".75" /><ellipse cx="12" cy="14" rx="10.4" ry="5.3" opacity=".45" /></svg>
        {labels.tap}
      </button>
    </div>
  );
}

/** The same picture without the live sea, for a calm page such as a business card. */
export function MiniStill({ className = '' }: { className?: string }) {
  return (
    <div className={`on-dark ${css.box} ${className}`}>
      <picture>
        <source type="image/avif" srcSet="/scene/mini.avif" />
        <img src="/scene/mini.webp" alt="" className={css.still} />
      </picture>
      <img src="/scene/logo.svg" alt="" width={706} height={352} className={css.logo} />
    </div>
  );
}

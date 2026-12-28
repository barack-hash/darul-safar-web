"use client";

import { useRef, type ReactNode } from 'react';
import { useQuietStart } from './load';
import css from './light-court.module.css';

export type LightCourtProps = {
  className?: string;
  /** Headline and buttons, as normal HTML. They stand at the bottom, on the start side. */
  children?: ReactNode;
};

/**
 * The top of the pilgrimage page: a bright morning. The sun comes through arches and stone screens into a quiet hall of pale stone.
 * The place is made up and holds nothing sacred. There is nothing to play with here, on purpose.
 */
export default function LightCourt({ className = '', children }: LightCourtProps) {
  const hero = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), foot = useRef<HTMLSpanElement>(null), shade = useRef<HTMLDivElement>(null);

  useQuietStart(hero, async (alive) => {
    const { createCourt } = await import('./engine/court');
    if (!alive()) return () => {};
    const host = hero.current!, box = stage.current!, canvas = document.createElement('canvas');
    canvas.className = css.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    const fit = () => { canvas.style.height = `${host.clientHeight}px`; };
    fit();
    box.insertBefore(canvas, shade.current);
    let api: any, gone = false;
    const size = new ResizeObserver(() => { fit(); api?.resize(); });
    size.observe(host);
    size.observe(box);
    const end = () => {
      if (gone) return;
      gone = true;
      size.disconnect();
      canvas.style.opacity = '0';
      setTimeout(() => { api?.destroy(); canvas.remove(); }, 900);
    };
    try {
      api = createCourt(canvas, {
        rtl: getComputedStyle(host).direction === 'rtl',
        frame: () => {
          const a = foot.current!.getBoundingClientRect(), b = canvas.getBoundingClientRect();
          return { x: a.left + a.width / 2 - b.left, y: a.top - b.top, r: a.width, wide: true };
        },
      });
    } catch {
      end();
      return () => {};
    }
    api.on('ready', () => { canvas.style.opacity = '1'; });
    for (const bad of ['lost', 'slow', 'error']) api.on(bad, end);
    if (process.env.NODE_ENV !== 'production') (window as any).__scene = api;
    return end;
  });

  return (
    <section ref={hero} data-scene className={`${css.court} ${className}`}>
      <div ref={stage} className={css.stage}>
        <picture>
          <source media="(min-width: 700px)" type="image/avif" srcSet="/scene/court-morning-wide.avif" />
          <source media="(min-width: 700px)" type="image/webp" srcSet="/scene/court-morning-wide.webp" />
          <source type="image/avif" srcSet="/scene/court-morning-tall.avif" />
          <img src="/scene/court-morning-tall.webp" alt="" fetchPriority="high" className={css.still} />
        </picture>
        <span ref={foot} aria-hidden className={css.foot} />
        {/* the canvas of the live scene is placed here */}
        <div ref={shade} aria-hidden className={css.shade} />
      </div>
      <div className={css.words}>{children}</div>
    </section>
  );
}

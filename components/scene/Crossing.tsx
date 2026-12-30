"use client";

import { PlaneLanding, PlaneTakeoff } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { tellGuide } from './Guide';
import { tellWater } from './Water';
import { useQuietStart } from './load';
import css from './crossing.module.css';

export type CrossingProps = {
  /** `from` and `to` are the names of the two cities in the picture. Without them the picture has no names. */
  labels: { fly: string; again: string; skip: string; look: string; from?: string; to?: string };
  className?: string;
  /** Headline and buttons, as normal HTML. They stand at the bottom of the picture, on the start side. */
  children?: ReactNode;
};

type Step = 'still' | 'ready' | 'flying' | 'landed';

/** The flight starts by itself only once for each load of the website, not again when the visitor comes back from another page. */
let flownOnce = false;

/**
 * The top of the home page: a bright morning that turns into the white page below it. Everybody sees the still picture and the logo at once; the live scene comes later and takes its place without a jump.
 * The style sheet decides where the globe stands (--mx, --my, --r; the class is still called moon, from the night scene). The live scene reads that place, so both always match.
 * When the live scene is ready, the flight from Addis Ababa to Jeddah starts by itself: the plane leaves the globe, flies the route with white smoke behind it, and comes back to the globe.
 */
export default function Crossing({ labels, className = '', children }: CrossingProps) {
  const hero = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), moon = useRef<HTMLSpanElement>(null), logo = useRef<HTMLImageElement>(null);
  const shade = useRef<HTMLDivElement>(null), from = useRef<HTMLSpanElement>(null), to = useRef<HTMLSpanElement>(null), line = useRef<HTMLSpanElement>(null), scene = useRef<any>(null);
  const [step, setStep] = useState<Step>('still');
  const [looked, setLooked] = useState(false);

  useQuietStart(hero, async (alive) => {
    const { createDayScene } = await import('./engine/day');
    if (!alive()) return () => {};
    const host = hero.current!, box = stage.current!, canvas = document.createElement('canvas');
    canvas.className = css.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    const fit = () => { canvas.style.height = `${host.clientHeight}px`; };
    fit();
    box.insertBefore(canvas, shade.current);
    const rtl = getComputedStyle(host).direction === 'rtl';
    let api: any, gone = false;
    // fonts, a turned phone or a longer headline can move the moon: measure again
    const size = new ResizeObserver(() => { fit(); api?.resize(); });
    size.observe(host);
    size.observe(box);
    /** the live scene leaves and the still picture is there again, in the same place */
    const end = () => {
      if (gone) return;
      gone = true;
      size.disconnect();
      canvas.style.opacity = '0';
      for (const el of [logo.current, from.current, to.current]) el?.removeAttribute('style');
      delete host.dataset.live;
      tellGuide(null);
      tellWater(null);
      scene.current = null;
      setStep('still');
      setTimeout(() => { api?.destroy(); canvas.remove(); }, 450);
    };
    try {
      api = createDayScene(canvas, {
        host, rtl,
        frame: () => {
          const a = moon.current!.getBoundingClientRect(), b = canvas.getBoundingClientRect();
          return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top, r: a.width / 2, wide: getComputedStyle(box).getPropertyValue('--wide').trim() === '1' };
        },
      });
    } catch {
      end();
      return () => {};
    }
    scene.current = api;
    const tag = (el: HTMLSpanElement | null, at: number[], shown: boolean, hot: boolean) => {
      if (!el) return;
      const w = el.offsetWidth / 2 + 12;
      el.style.transform = `translate(${Math.round(Math.min(host.clientWidth - w, Math.max(w, at[0])) * 2) / 2}px, ${Math.round(at[1] * 2) / 2}px) translateX(-50%)`;
      el.style.opacity = shown ? '1' : '0';
      el.dataset.hot = hot ? '1' : '';
    };
    api.on('ready', () => {
      canvas.style.opacity = '1'; host.dataset.live = '1'; setStep('ready');
      // the plane may now leave the picture when the visitor scrolls, and guide them down the page
      tellGuide(api);
      // and the sea may run on down the page (Water.tsx)
      tellWater(api);
      // a moment to see the morning, then the flight. Not for a visitor who has already gone down the page
      if (!flownOnce) setTimeout(() => { if (!gone && !flownOnce && scrollY < 40) { flownOnce = true; api.play(); } }, 900);
    });
    api.on('frame', (v: any) => {
      const home = api.state.frame, [x, y, big] = v.moon;
      if (logo.current) {
        logo.current.style.transform = `translate(${x - home.x}px, ${y - home.y}px) scale(${big / home.r})`;
        logo.current.style.opacity = v.sharp ? '1' : '0';
      }
      tag(from.current, v.from, v.near === 'both' || v.near === 'from', v.near === 'from');
      tag(to.current, v.to, v.near === 'both' || v.near === 'to', v.near === 'to');
    });
    api.on('state', (p: string) => setStep((was) => (p === 'fly' ? 'flying' : p === 'rest' && was === 'flying' ? 'landed' : was)));
    api.on('progress', (k: number) => line.current?.style.setProperty('--done', String(k)));
    api.on('drag', () => setLooked(true));
    api.on('lost', end);
    api.on('slow', end);
    api.on('error', end);
    if (process.env.NODE_ENV !== 'production') (window as any).__scene = api;
    return () => { end(); };
  });

  const flying = step === 'flying';
  return (
    <section ref={hero} data-scene className={`${css.hero} ${className}`}>
      <div ref={stage} className={css.stage}>
        <div className={css.frame}>
          {/* The still pictures are taken from the live scene at rest (cities-*-2: with the land that slopes into the sea). A new still gets a new name, because files in public/ are kept by browsers. */}
          <picture>
            <source media="(min-width: 760px) and (min-aspect-ratio: 23/20)" type="image/avif" srcSet="/scene/cities-wide-2.avif" />
            <source media="(min-width: 760px) and (min-aspect-ratio: 23/20)" type="image/webp" srcSet="/scene/cities-wide-2.webp" />
            <source type="image/avif" srcSet="/scene/cities-tall-2.avif" />
            <img src="/scene/cities-tall-2.webp" alt="" fetchPriority="high" className={css.still} />
          </picture>
          <span ref={moon} aria-hidden className={css.moon} />
        </div>
        {/* the canvas of the live scene is placed here */}
        <div ref={shade} aria-hidden className={css.shade} />
        <img ref={logo} src="/scene/logo-day.svg" alt="" width={706} height={366} className={css.logo} />
        {labels.from ? <span ref={from} className={`${css.city} ${css.from}`}><PlaneTakeoff aria-hidden className="h-4 w-4 shrink-0 text-green rtl:-scale-x-100" />{labels.from}</span> : null}
        {labels.to ? <span ref={to} className={`${css.city} ${css.to}`}><PlaneLanding aria-hidden className="h-4 w-4 shrink-0 text-green rtl:-scale-x-100" />{labels.to}</span> : null}
      </div>
      <div className={css.words}>{children}</div>
      <div className={css.bar}>
        <div className={`wrap ${css.row}`} data-on={step !== 'still' || undefined}>
          <button type="button" className={css.fly} disabled={step === 'still'} onClick={() => (flying ? scene.current?.skip() : scene.current?.play())}>
            <span className={css.round}>
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="rtl:-scale-x-100">
                {flying ? <path d="M6 5.5v13a.6.6 0 0 0 .95.5L15 13.2v5.1c0 .4.3.7.7.7h1.6c.4 0 .7-.3.7-.7V5.7c0-.4-.3-.7-.7-.7h-1.6c-.4 0-.7.3-.7.7v5.1L6.95 5A.6.6 0 0 0 6 5.5Z" /> : <path d="M2.6 19.2h18.8v1.9H2.6zM21.9 9.3a1.6 1.6 0 0 0-2-1.1l-5.1 1.4L8.2 3.4l-1.9.5 4 6.9-4.8 1.3-1.9-1.5-1.4.4 1.8 3.1.7 1.2 16.1-4.3a1.6 1.6 0 0 0 1.1-1.7Z" />}
              </svg>
            </span>
            {flying ? labels.skip : step === 'landed' ? labels.again : labels.fly}
          </button>
          <span ref={line} aria-hidden className={css.line} data-on={flying || undefined} />
          <span className={css.look} hidden={flying} data-on={!looked || undefined}>{labels.look}</span>
        </div>
      </div>
    </section>
  );
}

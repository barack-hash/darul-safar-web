"use client";

import { useState, type MouseEvent } from 'react';
import { WhitePlane } from '@/components/layout/MenuArt';
import { useLanguage } from '@/context/LanguageContext';
import css from './status.module.css';
import { SCENE_TEXTS } from './texts';

type Ring = { id: number; x: number; y: number; wait: number };

/** The bright morning of the offline page above the words of "Page not found" and of the error screens. Styles, the logo and the white plane of the site: nothing else is fetched. */
export function StatusSky() {
  const { lang } = useLanguage();
  const [rings, setRings] = useState<Ring[]>([]);
  const [logo, setLogo] = useState(true);

  const drop = (x: number, y: number) => setRings((all) => [...all.slice(-9), ...[0, 1, 2].map((n) => ({ id: performance.now() + n / 10, x, y, wait: n * 260 }))]);
  // A tap on the water, where it lies. The button does the same for the keyboard, somewhere on the water.
  const touch = (event: MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    if (event.target instanceof Element && event.target.closest('button')) return drop(width * (0.25 + Math.random() * 0.5), height * 0.8);
    const y = event.clientY - top;
    if (y > height * 0.66) drop(event.clientX - left, y);
  };

  return (
    <div className={css.top} onClick={touch}>
      <span aria-hidden className={css.cloud} />
      <span aria-hidden className={css.cloud} />
      <span aria-hidden className={css.cloud} />
      <span aria-hidden className={css.plane}>
        <WhitePlane />
      </span>
      {/* Without a connection the logo may be missing: then the sky and the sea stay. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing of our own */}
      {logo ? <img src="/scene/logo-day.svg" alt="" width={706} height={366} className={css.logo} onError={() => setLogo(false)} /> : null}
      {rings.map(({ id, x, y, wait }) => (
        <i key={id} aria-hidden className={css.ring} style={{ left: x, top: y, animationDelay: `${wait}ms` }} onAnimationEnd={() => setRings((all) => all.filter((one) => one.id !== id))} />
      ))}
      <button type="button" className={css.tap}>
        {SCENE_TEXTS[lang].tap}
      </button>
    </div>
  );
}

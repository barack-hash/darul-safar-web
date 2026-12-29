"use client";

import { useEffect, useRef, useState } from 'react';
import { useQuietStart } from '@/components/scene/load';
import { HOME, nightShape } from './engine/sun';
import { STILL_LAND, STILL_LIGHTS, STILL_NET, STILL_PINS, STILL_SEAS } from './globe-still';
import css from './globe.module.css';

type City = 'addis' | 'riyadh' | 'dubai';
/** Runs while the page is read, before its code is there: draws the night of this moment into the still globe. */
const NIGHT_NOW = `document.currentScript.parentNode.querySelector('mask path').setAttribute('d',(${nightShape})(Date.now(),${HOME[0]},${HOME[1]}))`;
type Props = { city: City | null; onPick?: (city: City) => void; live: boolean };
type Handle = { turnTo: (city: string | null) => void; stop: () => void };

/**
 * A small globe on a silver foot. First a still drawing: land, sea and the three pins as the resting globe shows them, and the side where it is night now,
 * worked out from the clock of the browser, so the very first globe people see is true.
 * For visitors and devices that want movement, the live ball (engine/globe.js) is laid over it in the same place with the same day and night: it turns with a drag and turns to a city.
 * Only decoration: the tool beside it says the times in words.
 */
export default function Globe({ city, onPick, live }: Props) {
  // The page was built at another hour, so the night is drawn in the browser: first by the few lines at the end of the drawing, which run before anything else of the page
  // (so the first globe on the screen is already true), then from here, with one new outline a minute.
  const [night, setNight] = useState(() => (typeof window === 'undefined' ? '' : nightShape(Date.now(), HOME[0], HOME[1])));
  useEffect(() => {
    const draw = () => setNight(nightShape(Date.now(), HOME[0], HOME[1]));
    draw();
    const timer = setInterval(draw, 60_000);
    return () => clearInterval(timer);
  }, []);
  const world = (sea: string, land: string, lines: number) => (
    <>
      <rect width="1000" height="1000" fill={sea} />
      <path d={STILL_LAND} fill={land} />
      <path d={STILL_SEAS} fill={sea} />
      <path d={STILL_NET} fill="none" stroke="#fff" strokeOpacity={lines} strokeWidth="2.5" />
    </>
  );
  return (
    <div className={css.globe}>
      <i className={css.foot} />
      <div className={css.ball}>
        <svg viewBox="0 0 1000 1000" aria-hidden>
          <defs>
            <radialGradient id="ds-globe-sea" cx="30%" cy="24%" r="85%">
              <stop offset="0" stopColor="#2a9fae" />
              <stop offset=".55" stopColor="#138497" />
              <stop offset="1" stopColor="#0a6474" />
            </radialGradient>
            <radialGradient id="ds-globe-land" cx="30%" cy="24%" r="85%">
              <stop offset="0" stopColor="#fff" />
              <stop offset=".5" stopColor="#eef1f1" />
              <stop offset="1" stopColor="#c3cacc" />
            </radialGradient>
            <radialGradient id="ds-globe-light" cx="27%" cy="20%" r="30%">
              <stop offset="0" stopColor="#fff" stopOpacity=".42" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ds-globe-form" cx="30%" cy="26%" r="80%">
              <stop offset=".45" stopColor="#031c24" stopOpacity="0" />
              <stop offset="1" stopColor="#031c24" stopOpacity=".3" />
            </radialGradient>
            <clipPath id="ds-globe-ball">
              <circle cx="500" cy="500" r="499" />
            </clipPath>
            <filter id="ds-globe-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
            <mask id="ds-globe-night" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
              <path d={night} fill="#fff" filter="url(#ds-globe-soft)" suppressHydrationWarning />
            </mask>
          </defs>
          <g clipPath="url(#ds-globe-ball)">
            {world('url(#ds-globe-sea)', 'url(#ds-globe-land)', 0.2)}
            <g mask="url(#ds-globe-night)">
              {world('#0a4a5e', '#3d8091', 0.09)}
              {STILL_LIGHTS.map(([x, y]) => (
                <circle key={`${x} ${y}`} cx={x} cy={y} r="4.5" fill="#fff" fillOpacity=".9" />
              ))}
            </g>
            <rect width="1000" height="1000" fill="url(#ds-globe-form)" />
            <rect width="1000" height="1000" fill="url(#ds-globe-light)" />
          </g>
          {Object.values(STILL_PINS).map(([x, y, fx, fy]) => (
            <g key={x}>
              <line x1={fx} y1={fy} x2={x} y2={y} stroke="#c7cdd0" strokeWidth="6" />
              <circle cx={x} cy={y} r="27" fill="#fff" />
              <circle cx={x} cy={y} r="21" fill="#00788a" />
            </g>
          ))}
        </svg>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: NIGHT_NOW }} />
        {live ? <LiveBall city={city} onPick={onPick} /> : null}
      </div>
      <i className={css.lip} />
    </div>
  );
}

function LiveBall({ city, onPick }: Pick<Props, 'city' | 'onPick'>) {
  const canvas = useRef<HTMLCanvasElement>(null), globe = useRef<Handle | null>(null), wanted = useRef(city), pick = useRef(onPick);
  wanted.current = city;
  pick.current = onPick;
  useEffect(() => globe.current?.turnTo(city), [city]);
  useQuietStart(canvas, async (alive) => {
    const { startGlobe } = await import('./engine/globe');
    const made: Handle | null = alive() && canvas.current ? startGlobe(canvas.current, { onPick: (id: City) => pick.current?.(id) }) : null;
    if (!made) return () => {};
    globe.current = made;
    made.turnTo(wanted.current);
    return () => {
      globe.current = null;
      made.stop();
    };
  });
  return <canvas ref={canvas} />;
}

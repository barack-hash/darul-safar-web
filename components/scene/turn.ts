import { useEffect, type RefObject } from 'react';

/**
 * Lets a thing of paper turn a little with the mouse, or with a sideways drag of the finger. Gives the style sheet --ry and --rx from -1 to 1.
 * It works only while something moves, listens to nothing when the visitor wants less motion, and leaves scrolling to the page (the style sheet says touch-action: pan-y).
 */
export function useTurn(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const off = new AbortController(), listen = { signal: off.signal, passive: true };
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, from: number | null = null, seen = false;
    const step = () => {
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      const still = Math.abs(tx - x) + Math.abs(ty - y) < 0.002;
      el.style.setProperty('--ry', x.toFixed(4));
      el.style.setProperty('--rx', y.toFixed(4));
      raf = still ? 0 : requestAnimationFrame(step);
    };
    const go = (a: number, b: number) => {
      tx = Math.min(1, Math.max(-1, a));
      ty = Math.min(1, Math.max(-1, b));
      if (!raf && seen) raf = requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    watch.observe(el);
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        if (!seen) return;
        const r = el.getBoundingClientRect();
        go((e.clientX - r.left - r.width / 2) / (innerWidth * 0.5), (e.clientY - r.top - r.height / 2) / (innerHeight * 0.6));
      } else if (from !== null) go((e.clientX - from) / (el.offsetWidth * 0.4), 0);
    }, listen);
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') from = e.clientX; }, listen);
    const rest = () => { if (from !== null) { from = null; go(0, 0); } };
    addEventListener('pointerup', rest, listen);
    addEventListener('pointercancel', rest, listen);
    document.documentElement.addEventListener('mouseleave', () => go(0, 0), listen);
    return () => { off.abort(); watch.disconnect(); cancelAnimationFrame(raf); };
  }, [ref]);
}

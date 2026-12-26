import { useEffect, useRef, type RefObject } from 'react';

/** The live scene is only for devices and visitors that want it. Everybody else keeps the still picture. */
export function mayDraw() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (n.connection?.saveData || n.connection?.effectiveType?.includes('2g')) return false;
  if (n.deviceMemory && n.deviceMemory <= 2) return false;
  return typeof WebGL2RenderingContext !== 'undefined';
}

/**
 * Runs `start` once: after the page has loaded, when the browser has nothing better to do and `ref` is on the screen.
 * `start` gives back a function that stops and frees everything. It also stops when the visitor asks for less motion.
 */
export function useQuietStart(ref: RefObject<HTMLElement | null>, start: (alive: () => boolean) => Promise<() => void>) {
  const latest = useRef(start);
  latest.current = start;
  useEffect(() => {
    const box = ref.current;
    if (!box || !mayDraw()) return;
    let alive = true, begun = false, stop: (() => void) | undefined;
    const go = () => {
      if (!alive || begun) return;
      begun = true;
      watch.disconnect();
      latest.current(() => alive).then((end) => (alive ? (stop = end) : end()), () => {});
    };
    const quiet = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 300));
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && (document.readyState === 'complete' ? quiet() : addEventListener('load', quiet, { once: true })));
    watch.observe(box);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const end = () => {
      alive = false;
      watch.disconnect();
      removeEventListener('load', quiet);
      stop?.();
      stop = undefined;
    };
    motion.addEventListener('change', end);
    return () => {
      motion.removeEventListener('change', end);
      end();
    };
  }, [ref]);
}

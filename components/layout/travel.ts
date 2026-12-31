"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';
import { menuPageOf } from './pages';

/**
 * A smooth change from one page to the next, with the browser's own View Transitions (no package). The styles are at the end of app/globals.css.
 *
 * Two ways:
 *   grow   a tap on a picture that leads to a page (a link with data-way="grow"): the picture grows from its place into the top of the new page
 *   plane  every other link, the menu, the top bar, the logo and the bottom of the page: the old page fades, the new one comes in,
 *          and where the new page starts with a sky the white plane crosses it once
 *
 * The rules it keeps:
 * - The page change starts at the tap. The browser holds the old picture still only until the new page is there, which takes about 40 ms.
 *   If that takes longer than 150 ms, the movement is given up: the page is free again and changes the plain way, as soon as it can.
 * - A second tap wins at once. While the pictures of a change lie over the page, the browser gives every tap to the page as a whole: the movement ends there and then, and the tap is passed on to what lies under it.
 * - Back and Forward are never touched: the browser and Next.js change the page and find the old place by themselves. Only after that the new page comes in softly,
 *   and a picture that had grown goes back into its small place. (Holding the old page still on Back would mean taking the scroll memory away from the browser.)
 * - Only between the main pages and Privacy; to and from Careers with a tap in the menu (the card on a phone, the bar on a computer), and Back from there. The cards (/tap, /card) and the error pages change the plain way.
 * - A new page always opens at its very top, with movement or without. Next.js alone leaves the page where it was when the visitor had scrolled less than the height of the top bar: the first words
 *   of the new page can then be seen already, so it does not scroll (the room for the bar is above them, in SiteShell). See usePageChange.
 * - Without View Transitions, and for a visitor who asked for less motion, the pages change as before.
 */
type Way = 'grow' | 'plane';

const clean = (path: string) => path.replace(/\/+$/, '') || '/';
/** The pages that change with movement */
const PAGES = ['/', '/ticketing', '/visas', '/pilgrimage', '/tools', '/privacy'];
/** The pages that start with a sky, where the plane can cross. Home has its own plane, on the logo; the hall of the Umrah page and the table of the Visas page are no place for one. */
const SKY = ['/ticketing', '/tools'];
const pair = (a: string, b: string) => a !== b && PAGES.includes(a) && PAGES.includes(b);
/** In the menu Careers changes as the other rows do. Elsewhere its links change the plain way. */
const menuPair = (a: string, b: string) => a !== b && menuPageOf(b) !== null && (PAGES.includes(a) || menuPageOf(a) !== null);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOFT = 'cubic-bezier(.3,.6,.2,1)';

let shown = ''; // the page on the screen
let waiting: { to: string; done: () => void } | null = null; // a change that is on its way
let running: { skipTransition: () => void; finished: Promise<void> } | null = null;
let last: { from: string; to: string; way: Way } | null = null; // the last change made here, so Back can undo it the same way
let left: { path: string; top: DOMRect | null; t: number } | null = null; // what was on the screen when Back or Forward was pressed
let hop = 0;

/** Where the picture at the top of the page is, if it can be seen */
function topPicture(): DOMRect | null {
  const box = document.querySelector('#main [data-scene]')?.getBoundingClientRect();
  return box && box.bottom > 120 ? box : null;
}

/** The white plane crosses the sky at the top of the new page once, with a little white smoke: under the top bar and over the first words, never on them. */
function cross(back: boolean) {
  const strip = document.getElementById('go-plane'), plane = strip?.firstElementChild as HTMLElement | null, bar = document.querySelector('[data-top-bar]')?.getBoundingClientRect().bottom ?? 0;
  if (!strip || !plane || !SKY.includes(shown) || scrollY > 4) return;
  const words = document.querySelector('#main h1')?.getBoundingClientRect().top ?? 0, size = innerWidth < 1024 ? 40 : 52, room = words - bar;
  if (room < size + 24) return;
  const width = innerWidth, rtl = document.documentElement.dir === 'rtl';
  strip.style.cssText = `top:${Math.round(bar + (room - size) / 2 - 10)}px;height:${size + 20}px;--s:${size}px;transform:${back !== rtl ? 'scaleX(-1)' : 'none'}`;
  strip.setAttribute('data-on', '');
  plane.getAnimations().forEach((a) => a.cancel());
  plane
    .animate(
      [
        { transform: `translate(${-size * 1.3}px, 14px) rotate(-7deg)`, opacity: 0 },
        { opacity: 1, offset: 0.14 },
        { opacity: 1, offset: 0.78 },
        { transform: `translate(${width + size * 0.3}px, 0px) rotate(-3deg)`, opacity: 0 },
      ],
      { duration: Math.min(780, Math.max(540, width * 0.5)), delay: 150, easing: 'cubic-bezier(.4,.15,.3,1)', fill: 'both' },
    )
    .finished.then(() => strip.removeAttribute('data-on'), () => undefined);
}

/** A link was tapped: change the page with movement */
function change(router: ReturnType<typeof useRouter>, href: string, wanted: Way, link: HTMLElement) {
  const root = document.documentElement, from = shown, to = clean(new URL(href, location.href).pathname), t0 = performance.now();
  running?.skipTransition();
  const picture = wanted === 'grow' ? link.querySelector<HTMLElement>('picture img') : null, way: Way = picture ? 'grow' : 'plane';
  picture?.style.setProperty('view-transition-name', 'door');
  const word = document.querySelector('[data-bar-word]')?.textContent;
  root.dataset.go = way;
  let timer = 0;
  const move = document.startViewTransition(
    () =>
      new Promise<void>((done) => {
        waiting = {
          to,
          done: () => {
            clearTimeout(timer);
            const here = () => {
              // the new page is there: say where the picture grows to, or send the plane
              const top = topPicture();
              if (way === 'grow' && top) for (const [name, n] of [['x', top.left], ['y', top.top], ['w', top.width], ['h', top.height]] as const) root.style.setProperty(`--door-${name}`, `${n}px`);
              if (way === 'plane') cross(false);
              // "new": the bar at the thumb of the old page leaves, the new page starts without one. "same": and the word of the main button did not change
              root.dataset.goAt = document.querySelector('[data-bar-word]')?.textContent === word ? 'same' : 'new';
              last = { from, to, way };
              done();
            };
            // a link to one tool: the Tools page first goes to that tool
            if (href.includes('?')) window.setTimeout(here, 30);
            else here();
          },
        };
        router.push(href);
        // too slow: the page is free again, and changes the plain way when it is ready
        timer = window.setTimeout(() => {
          if (waiting?.to !== to) return;
          waiting = null;
          done();
          move.skipTransition();
        }, Math.max(0, 150 - (performance.now() - t0)));
      }),
  );
  running = move;
  move.ready.catch(() => undefined); // given up or ended by a second tap: that is no error
  move.finished
    .finally(() => {
      picture?.style.removeProperty('view-transition-name');
      if (running !== move) return;
      running = null;
      delete root.dataset.go;
      delete root.dataset.goAt;
      for (const name of 'xywh') root.style.removeProperty(`--door-${name}`);
    })
    .catch(() => undefined);
}

/** The page changed with Back or Forward: the new page comes in softly. The way that brought the visitor here is played the other way round. */
function arrive(path: string) {
  const from = left;
  left = null;
  if (!from || performance.now() - from.t > 1000 || calm() || !document.body.animate) return;
  const undo = last?.from === path && last.to === from.path;
  if (!undo && !pair(from.path, path)) return;
  const way = undo ? last!.way : 'plane';
  // one frame later the browser has put the page back where it was
  requestAnimationFrame(() => {
    const main = document.getElementById('main');
    if (!main || shown !== path) return;
    main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' });
    main.querySelector(':scope > section')?.animate([{ transform: `translateY(${undo ? -8 : 8}px)` }, { transform: 'none' }], { duration: 420, easing: SOFT });
    if (way === 'plane') return cross(undo);
    // the small picture that grew into the top of the other page comes back from there into its place
    const small = document.querySelector<HTMLElement>(`#main a[data-way="grow"][href="${from.path}"] picture`)?.parentElement, now = small?.getBoundingClientRect(), top = from.top;
    if (!small || !now || !top || now.bottom < 80 || now.top > innerHeight) return;
    small.style.zIndex = '1';
    small
      .animate([{ transformOrigin: '0 0', transform: `translate(${top.left - now.left}px, ${top.top - now.top}px) scale(${top.width / now.width}, ${top.height / now.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 460, easing: SOFT })
      .finished.then(() => small.style.removeProperty('z-index'), () => small.style.removeProperty('z-index'));
  });
}

/** Used once, by the frame of the site (SiteShell). `pathname` is the page that is on the screen. */
export function usePageChange(pathname: string) {
  const router = useRouter();

  useLayoutEffect(() => {
    const path = clean(pathname), was = shown;
    shown = path;
    // Before the new page is painted. Not after Back or Forward (the browser finds the old place), and not for a link to a place on a page (Next.js goes there). A link to one tool scrolls after this.
    if (was && was !== path && !left && !location.hash && scrollY) scrollTo({ top: 0, behavior: 'instant' });
    if (waiting?.to === path) {
      const { done } = waiting;
      waiting = null;
      done();
    } else if (was && was !== path) arrive(path);
  }, [pathname]);

  useEffect(() => {
    // Before anything else hears the tap. Taps with Ctrl, Cmd, Shift, Alt or the middle button, links to other sites, to WhatsApp, to the phone and to a place on a page (#) are left alone.
    const tap = (event: MouseEvent) => {
      if (running && event.target === document.documentElement) {
        // a tap during the movement: end it, and give the tap to what is there
        const { clientX, clientY } = event, done = running.finished;
        running.skipTransition();
        const pass = () => {
          const hit = document.elementFromPoint(clientX, clientY), part = hit?.closest<HTMLElement>('a,button,input,select,textarea,label,[tabindex]') ?? hit;
          if (!(part instanceof HTMLElement)) return;
          part.focus({ preventScroll: true });
          part.click();
        };
        return void done.then(pass, pass);
      }
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || calm()) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      // a link with a question mark goes its own way, except the links to one tool (/tools?tool=money): they change the page as the menu does, and the Tools page goes to the tool
      if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin || link.hash || (link.search && !/^\?tool=\w+$/.test(link.search))) return;
      const to = clean(link.pathname), menu = link.closest('#site-menu'), smooth = 'startViewTransition' in document && (link.closest('#site-menu, [data-top-bar] nav') ? menuPair : pair)(shown, to), href = link.pathname + link.search;
      running?.skipTransition(); // a second tap wins at once
      if (to === shown || (!smooth && !menu)) return;
      event.preventDefault();
      clearTimeout(hop);
      router.prefetch(href);
      const go = () => (smooth ? change(router, href, link.dataset.way === 'grow' ? 'grow' : 'plane', link) : router.push(href));
      // in the menu the plane first flies to the tapped row, while the page is already loading
      if (menu?.hasAttribute('data-plane')) hop = window.setTimeout(go, 180);
      else go();
    };
    // Back or Forward: note what is on the screen now, before the page changes
    const leave = () => {
      running?.skipTransition();
      // the same page with another question mark or place (/tools?tool=money): nothing to note
      left = clean(location.pathname) === shown ? null : { path: shown, top: topPicture(), t: performance.now() };
    };
    document.addEventListener('click', tap, true);
    window.addEventListener('popstate', leave, true);
    return () => {
      clearTimeout(hop);
      document.removeEventListener('click', tap, true);
      window.removeEventListener('popstate', leave, true);
    };
  }, [router]);
}

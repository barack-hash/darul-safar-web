"use client";

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { pageOf } from '@/components/layout/pages';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref } from '@/lib/site';
import css from './status.module.css';
import { WAIT_TEXTS } from './texts-small';

/**
 * Two small helpers for weak connections. Belongs once in app/layout.tsx, inside <Providers>.
 * 1. Stores the offline page on the device, after the first page has loaded (public/sw.js).
 * 2. A link was pressed and the new page is still on its way: after 0.6 seconds a small sign says so. The page on the screen stays
 *    readable, and a page that is ready is never held back. (A loading.tsx cannot do this: Next shows it only once the server has answered.)
 */
export function StatusHelpers() {
  const pathname = usePathname();
  const text = WAIT_TEXTS[useLanguage().lang];
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const start = () => void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  // Runs again for every new page, which also takes the sign away.
  useEffect(() => {
    let timer = 0;
    const stop = () => {
      window.clearTimeout(timer);
      setWaiting(false);
    };
    const press = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.origin !== window.location.origin || (link.target && link.target !== '_self') || link.pathname === window.location.pathname) return;
      // Only real pages of the site. A download such as "Save contact" never leaves the page, so the sign would stay.
      if (!pageOf(link.pathname) && link.pathname !== '/privacy' && !link.closest('#site-menu')) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setWaiting(true), 600);
    };
    document.addEventListener('click', press);
    window.addEventListener('pageshow', stop);
    return () => {
      stop();
      document.removeEventListener('click', press);
      window.removeEventListener('pageshow', stop);
    };
  }, [pathname]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-[55] grid justify-items-center px-4 lg:top-24">
      {waiting ? (
        <div className={`${css.wait} pointer-events-auto max-w-sm rounded-3xl border border-line bg-white px-6 py-3 text-center text-ink shadow-card`}>
          <span aria-hidden className={css.sky}>
            <svg viewBox="-12 -11 24 22" width="22" height="20" fill="var(--color-green)">
              <path d="M11 0 4-2-2-10h-3l3 8.500-6 .5-2.500-3h-2L-11 0l-1.500 4h2l2.500-3 6 .5-3 8.500h3L4 2z" />
            </svg>
          </span>
          <p className="font-semibold">{text.wait}</p>
          <p className={css.slow}>
            {text.slow}{' '}
            <a href={telHref} dir="ltr" className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold underline underline-offset-4">
              {PHONE_DISPLAY}
            </a>
          </p>
        </div>
      ) : null}
    </div>
  );
}

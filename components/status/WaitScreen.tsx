"use client";

import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref } from '@/lib/site';
import css from './status.module.css';
import { WAIT_TEXTS } from './texts-small';

/** Seen only while a page is still on its way. A page that is ready is never held back for it. */
export default function WaitScreen() {
  const text = WAIT_TEXTS[useLanguage().lang];
  return (
    <div role="status" className="on-dark grid min-h-[28rem] place-items-center bg-night px-6 pb-10 pt-28 text-center text-white">
      <div className={css.wait}>
        <svg viewBox="0 0 240 90" width="240" height="90" aria-hidden className="mx-auto rtl:-scale-x-100">
          <path d="M4 76C70-12 170-12 236 76" fill="none" stroke="var(--color-gold-light)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0 9" />
          <path className={css.plane} d="M11 0 4-2-2-10h-3l3 8.500-6 .5-2.500-3h-2L-11 0l-1.500 4h2l2.500-3 6 .5-3 8.500h3L4 2z" fill="#fff" />
        </svg>
        <p className="mt-4 text-lg font-semibold">{text.wait}</p>
        <p className={`${css.slow} mt-2 text-white/90`}>
          {text.slow}{' '}
          <a href={telHref} dir="ltr" className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold underline underline-offset-4">
            {PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </div>
  );
}

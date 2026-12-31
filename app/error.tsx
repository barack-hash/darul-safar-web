"use client";

import { lazy, Suspense, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { BROKE_TEXTS } from '@/components/status/texts-small';

type Props = { error: Error & { digest?: string } };

/** The morning sky of the other status screens, running out into the white page. */
const SKY = 'bg-gradient-to-b from-[#86c0e2] via-[#e3f4f8] to-white';

/** When even the screen itself cannot be fetched. */
function Plain() {
  const text = BROKE_TEXTS[useLanguage().lang];
  return (
    <div role="alert" className={`grid min-h-[28rem] place-content-center justify-items-center gap-5 px-6 pt-20 text-center ${SKY}`}>
      <h1 className="h-section">{text.title}</h1>
      <button type="button" onClick={() => window.location.reload()} className="btn btn-green">
        {text.again}
      </button>
    </div>
  );
}

const Screen = lazy(() => import('@/components/status/CrashScreen').catch(() => ({ default: Plain })));

export default function PageError({ error }: Props) {
  // A part of the page did not arrive: a lost connection, or a new version of the site went live. One fresh start usually helps.
  // Without a connection that start shows the stored offline page. Not more often than once in 20 seconds.
  useEffect(() => {
    if (error.name !== 'ChunkLoadError') return;
    try {
      if (Date.now() - Number(sessionStorage.getItem('ds-fresh')) < 20_000) return;
      sessionStorage.setItem('ds-fresh', String(Date.now()));
      window.location.reload();
    } catch {
      // Storage is blocked: the button is there.
    }
  }, [error]);
  return (
    <Suspense fallback={<div className={`min-h-[28rem] ${SKY}`} />}>
      <Screen error={error} />
    </Suspense>
  );
}

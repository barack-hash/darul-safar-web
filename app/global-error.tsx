"use client";

import { useEffect, useState } from 'react';
import { BROKE_TEXTS } from '@/components/status/texts-small';
import { PHONE_DISPLAY, telHref } from '@/lib/site';

const button = { display: 'inline-block', minHeight: 52, padding: '14px 24px', borderRadius: 26, border: 0, font: '600 17px/24px system-ui, sans-serif', textDecoration: 'none', cursor: 'pointer', boxSizing: 'border-box' } as const;

/** The last net: even the frame of the site broke. It brings its own styles, because nothing else may be there. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const [lang, setLang] = useState<keyof typeof BROKE_TEXTS>('en');
  const text = BROKE_TEXTS[lang];
  useEffect(() => {
    console.error(error);
    try {
      const saved = window.localStorage.getItem('darulsafar-lang');
      if (saved && saved in BROKE_TEXTS) setLang(saved as keyof typeof BROKE_TEXTS);
    } catch {
      // Storage is blocked: English.
    }
  }, [error]);
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#04231c', color: '#fff', font: '400 17px/1.6 system-ui, sans-serif' }}>
        <title>Darul Safar</title>
        <main style={{ maxWidth: 480, padding: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- must work when everything else does not */}
          <img src="/logo/mark-white-gold-plane.svg" alt="Darul Safar" width={160} height={80} />
          <h1 style={{ margin: '24px 0', font: '700 28px/1.25 system-ui, sans-serif' }}>{text.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: '#d4af37', color: '#04231c' }}>
              {text.again}
            </button>
            <a href={telHref} dir="ltr" style={{ ...button, border: '1.5px solid rgb(255 255 255 / 0.6)', color: '#fff' }}>
              {PHONE_DISPLAY}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

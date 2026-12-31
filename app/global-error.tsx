"use client";

import { useEffect, useState } from 'react';
import { BROKE_TEXTS } from '@/components/status/texts-small';
import { PHONE_DISPLAY, telHref } from '@/lib/site';

/** The letters of the site when its styles are there, otherwise those of the phone. The sizes are Section and Text of app/globals.css. */
const FONT = "'DS Text','DS Text Ar',system-ui,sans-serif", TEXT = 'clamp(1rem, 0.977rem + 0.095vw, 1.0625rem)/1.6';
const button = { display: 'inline-block', minHeight: 52, padding: '11px 24px', borderRadius: 26, border: 0, font: `600 ${TEXT} ${FONT}`, textDecoration: 'none', cursor: 'pointer', boxSizing: 'border-box' } as const;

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
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(#86c0e2, #e3f4f8 45%, #fff 80%) no-repeat #fff', color: '#043440', font: `400 ${TEXT} ${FONT}` }}>
        <title>Darul Safar</title>
        <main style={{ maxWidth: 480, padding: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- must work when everything else does not */}
          <img src="/scene/logo-day.svg" alt="Darul Safar" width={200} height={104} style={{ background: 'radial-gradient(circle at 50.48% 64.5%, #fff 30px, transparent 31px)' }} />
          <h1 style={{ margin: '24px 0', font: `700 clamp(1.625rem, 1.393rem + 0.952vw, 2.25rem)/${lang === 'ar' ? 1.35 : lang === 'am' ? 1.3 : 1.2} ${FONT}`, letterSpacing: lang === 'am' || lang === 'ar' ? 0 : '-0.022em' }}>{text.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: '#00788a', color: '#fff' }}>
              {text.again}
            </button>
            <a href={telHref} dir="ltr" style={{ ...button, border: '1.5px solid #c4e4e9', background: '#fff', color: '#043440' }}>
              {PHONE_DISPLAY}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

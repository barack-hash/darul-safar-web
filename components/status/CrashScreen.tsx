"use client";

import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { StatusScreen } from './StatusScreen';
import { CRASH_TEXTS } from './texts';
import { BROKE_TEXTS } from './texts-small';

/** Shown in place of a page that broke. The usual reason is a lost connection while the page was being fetched. */
export default function CrashScreen({ error }: { error: Error & { digest?: string } }) {
  const { lang } = useLanguage();
  const [offline, setOffline] = useState(false);
  const text = CRASH_TEXTS[lang];

  useEffect(() => {
    console.error(error);
    // The page may have been scrolled down, and the words would stand behind the top bar.
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOffline(!navigator.onLine);
    const back = () => window.location.reload();
    window.addEventListener('online', back);
    return () => window.removeEventListener('online', back);
  }, [error]);

  return (
    <StatusScreen title={offline ? text.offline : BROKE_TEXTS[lang].title} text={offline ? text.offlineText : text.text}>
      <button type="button" onClick={() => window.location.reload()} className="btn btn-green">
        {BROKE_TEXTS[lang].again}
      </button>
    </StatusScreen>
  );
}

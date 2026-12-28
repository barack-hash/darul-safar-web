"use client";

import { Phone } from 'lucide-react';
import { lazy, Suspense, type ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { telHref, whatsappUrl } from '@/lib/site';
import css from './status.module.css';
import { SCENE_TEXTS } from './texts';

// Fetched only when the screen is shown. Without a connection the dark sky stays, and the words are there anyway.
const Scene = lazy(() => import('@/components/scene/MiniCrossing').catch(() => ({ default: () => null })));

/** One plain sentence, one thing to do first, and two ways to reach us. */
export function StatusScreen({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const { lang, t } = useLanguage();
  return (
    <section>
      <div className={css.top}>
        <Suspense>
          <Scene labels={SCENE_TEXTS[lang]} />
        </Suspense>
      </div>
      <div className="wrap pb-16 pt-10 lg:pb-24 lg:pt-14">
        <div role="alert">
          <h1 className="h-section max-w-2xl">{title}</h1>
          <p className="mt-2 max-w-read text-lead text-ink-2">{text}</p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {children}
          <a href={whatsappUrl('Salam Darul Safar.')} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            <WhatsAppIcon className="h-6 w-6 shrink-0 text-green" />
            {t.contact.whatsapp}
          </a>
          <a href={telHref} className="btn btn-line">
            <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
            {t.contact.call}
          </a>
        </div>
      </div>
    </section>
  );
}

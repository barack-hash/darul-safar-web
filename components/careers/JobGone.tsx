"use client";

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { OtherWays } from './parts';
import { CAREERS_TEXTS } from './texts';

/** A closed or unknown job. It says the same for both, so nobody can find out about jobs that are not public yet. */
export default function JobGone() {
  const { lang } = useLanguage();
  const text = CAREERS_TEXTS[lang];
  return (
    <div className="wrap pb-20 pt-10 lg:pb-32 lg:pt-20">
      <h1 className="h-hero max-w-[18ch]">{text.gone.title}</h1>
      <p className="mt-4 max-w-read text-lead text-ink-2">{text.gone.text}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link href="/careers" className="btn btn-green">
          {text.gone.button}
        </Link>
        <OtherWays message={text.sayAbout} quiet />
      </div>
    </div>
  );
}

"use client";

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { StatusScreen } from './StatusScreen';
import { CRASH_TEXTS, LOST_TEXTS } from './texts';

export default function LostScreen() {
  const { lang } = useLanguage();
  return (
    <StatusScreen {...LOST_TEXTS[lang]}>
      <Link href="/" className="btn btn-green">
        {CRASH_TEXTS[lang].home}
      </Link>
    </StatusScreen>
  );
}

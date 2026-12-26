"use client";

import { ChevronRight, Phone } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { LanguageRow } from './LanguagePicker';
import { PAGES, type PageKey } from './pages';
import { SHELL_TEXTS } from './shell-texts';
import { WhatsAppIcon } from './WhatsAppIcon';

type MobileMenuProps = { current: PageKey | null; onClose: () => void; /** Closed with the keyboard: the cursor goes back to the menu button. */ onEscape: () => void; word: string; onPress: () => void };

/** Fills the screen under the header: large rows with a picture, a word and what it is for. */
export function MobileMenu({ current, onClose, onEscape, word, onPress }: MobileMenuProps) {
  const { lang, t } = useLanguage();
  const text = SHELL_TEXTS[lang];
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    // Turned to landscape or a larger window: the full header is back.
    const wide = window.matchMedia('(min-width: 1024px)');
    wide.addEventListener('change', onClose);
    document.addEventListener('keydown', escape);
    sheet.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = before;
      wide.removeEventListener('change', onClose);
      document.removeEventListener('keydown', escape);
    };
  }, [onClose, onEscape]);

  return (
    <div ref={sheet} id="site-menu" className="sheet-in fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col overflow-y-auto overscroll-contain bg-white px-5 pb-6 pt-2 text-ink lg:hidden">
      <nav aria-label={text.openMenu}>
        <ul>
          {PAGES.map(({ key, href, icon: Icon }) => (
            <li key={key} className="border-b border-line last:border-0">
              <Link href={href} onClick={onClose} aria-current={current === key ? 'page' : undefined} className="flex min-h-[4.5rem] items-center gap-4 py-2">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${current === key ? 'bg-green text-white' : 'bg-green-soft text-green-deep'}`}>
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold leading-tight">{t.nav[key]}</span>
                  {key === 'home' ? null : <span className="block text-[15px] leading-snug text-muted">{text.about[key]}</span>}
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto grid gap-3 pt-5">
        <LanguageRow />
        <button type="button" onClick={onPress} className="btn btn-green w-full">
          {word}
        </button>
        <div className="grid grid-cols-2 gap-3">
          <a href={whatsappUrl('Salam Darul Safar, I have a question.')} target="_blank" rel="noopener noreferrer" className="btn btn-line px-3">
            <WhatsAppIcon className="h-6 w-6 shrink-0 text-green" />
            {text.whatsappShort}
          </a>
          <a href={telHref} aria-label={`${text.call}: ${PHONE_DISPLAY}`} className="btn btn-line px-3">
            <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
            {text.callShort}
          </a>
        </div>
      </div>
    </div>
  );
}

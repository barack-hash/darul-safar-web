"use client";

import { Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { SHELL_TEXTS } from './shell-texts';
import { WhatsAppIcon } from './WhatsAppIcon';

/** On a phone, after the first screen: book, WhatsApp and call stay at the thumb. Away while somebody fills in a form. */
export function ThumbBar({ onBook }: { onBook: () => void }) {
  const { lang, t } = useLanguage();
  const text = SHELL_TEXTS[lang];
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let typing = false;
    const look = () => setShown(!typing && window.scrollY > window.innerHeight * 0.7);
    const focus = (event: FocusEvent) => {
      typing = event.type === 'focusin' && event.target instanceof Element && event.target.matches('input, select, textarea');
      look();
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', focus);
    return () => {
      window.removeEventListener('scroll', look);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('focusout', focus);
    };
  }, []);

  return (
    <div
      inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] pt-2.5 transition-transform duration-300 lg:hidden ${shown ? '' : 'translate-y-full'}`}
    >
      <button type="button" onClick={onBook} className="btn btn-green min-w-0 flex-1 px-3">
        {t.hero.cta}
      </button>
      <a href={whatsappUrl('Salam Darul Safar, I have a question.')} target="_blank" rel="noopener noreferrer" aria-label={text.whatsapp} className="btn btn-line w-14 shrink-0 px-0">
        <WhatsAppIcon className="h-7 w-7 text-green" />
      </a>
      <a href={telHref} aria-label={`${text.call}: ${PHONE_DISPLAY}`} className="btn btn-line w-14 shrink-0 px-0">
        <Phone className="h-6 w-6 text-green" aria-hidden />
      </a>
    </div>
  );
}

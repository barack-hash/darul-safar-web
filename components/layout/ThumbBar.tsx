"use client";

import { Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { SHELL_TEXTS } from './shell-texts';
import { WhatsAppIcon } from './WhatsAppIcon';

type ThumbBarProps = { word: string; onPress: () => void; /** The form of the page is on the screen: it has its own button. */ away: boolean };

const way = 'flex min-h-13 min-w-15 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 text-[13px] font-semibold leading-tight text-ink active:bg-sunk';

/** On a phone, after the first screen: the main button, WhatsApp and call stay at the thumb. Away while somebody fills in a form. */
export function ThumbBar({ word, onPress, away }: ThumbBarProps) {
  const text = SHELL_TEXTS[useLanguage().lang];
  const [ready, setReady] = useState(false);
  const shown = ready && !away;

  useEffect(() => {
    let typing = false;
    const look = () => setReady(!typing && window.scrollY > window.innerHeight * 0.7);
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
      data-thumb-bar
      className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-line bg-white px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] pt-2.5 transition-transform duration-300 lg:hidden ${shown ? '' : 'translate-y-full'}`}
    >
      <button type="button" onClick={onPress} className="btn btn-green min-w-0 flex-1 px-3">
        {word}
      </button>
      <a href={whatsappUrl('Salam Darul Safar, I have a question.')} target="_blank" rel="noopener noreferrer" className={way}>
        <WhatsAppIcon className="h-6 w-6 text-green" />
        {text.whatsappShort}
      </a>
      <a href={telHref} aria-label={`${text.callShort}: ${PHONE_DISPLAY}`} className={way}>
        <Phone className="h-6 w-6 text-green" aria-hidden />
        {text.callShort}
      </a>
    </div>
  );
}

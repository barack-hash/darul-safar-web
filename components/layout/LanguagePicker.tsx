"use client";

import { Check, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { LANG_NAMES, SHELL_TEXTS } from './shell-texts';

/** Small button in the header. Each language stands in its own words, so anyone finds theirs. */
export function LanguagePicker({ light }: { light: boolean }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const short = LANG_NAMES.find(([code]) => code === lang)?.[2];

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`${SHELL_TEXTS[lang].language}: ${LANG_NAMES.find(([code]) => code === lang)?.[1]}`}
        className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-[15px] max-[359px]:px-1.5 font-semibold transition-colors ${light ? 'hover:bg-white/15' : 'hover:bg-sunk'}`}
      >
        <Globe className="h-5 w-5 shrink-0" aria-hidden />
        <span>{short}</span>
      </button>
      {open ? (
        <ul className="sheet-in absolute end-0 top-full z-10 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-white p-1.5 text-ink shadow-card">
          {LANG_NAMES.map(([code, name]) => (
            <li key={code}>
              <button
                type="button"
                lang={code}
                aria-pressed={lang === code}
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                  button.current?.focus({ preventScroll: true });
                }}
                className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3.5 text-start text-base font-semibold ${lang === code ? 'bg-green-soft text-green-deep' : 'hover:bg-sunk'}`}
              >
                {name}
                {lang === code ? <Check className="h-5 w-5" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The same choice as four large buttons, for the menu on a phone. */
export function LanguageRow() {
  const { lang, setLang } = useLanguage();
  return (
    <div role="group" aria-label={SHELL_TEXTS[lang].language} className="grid grid-cols-2 gap-1 rounded-2xl bg-[#eceff2] p-1">
      {LANG_NAMES.map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`min-h-11 rounded-xl px-2 text-base font-semibold ${lang === code ? 'bg-white text-green-deep shadow-[inset_0_-3px_0_var(--color-green)]' : 'text-ink-2'}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

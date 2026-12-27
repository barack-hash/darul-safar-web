"use client";

import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import en from './translations/en';
import type { Lang, Translations } from './translations/types';

export type { Lang, Translations };

const STORAGE_KEY = 'darulsafar-lang';
const LANGS: Lang[] = ['en', 'am', 'ar', 'om'];

// English ships with the page. The other languages are downloaded only when chosen,
// so nobody pays for four languages on a slow connection.
const loaders: Record<Exclude<Lang, 'en'>, () => Promise<{ default: Translations }>> = {
  ar: () => import('./translations/ar'),
  am: () => import('./translations/am'),
  om: () => import('./translations/om')
};

async function loadTranslations(lang: Lang): Promise<Translations> {
  if (lang === 'en') return en;
  return (await loaders[lang]()).default;
}

/** The language the visitor chose last time, when it is not English. */
function savedLang(): Exclude<Lang, 'en'> | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved !== 'en' && (LANGS as (string | null)[]).includes(saved) ? (saved as Exclude<Lang, 'en'>) : null;
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    /** Asked for by the head of the page (app/layout.tsx), long before this file runs. */
    dsWords?: { lang: Lang; words: Promise<Translations> };
  }
}

// The head of the page has asked for the words already. If that failed, they come the other way.
const early = typeof window === 'undefined' ? null : savedLang();
const asked = early && window.dsWords?.lang === early ? window.dsWords.words : null;
const earlyWords = early ? (asked ?? Promise.reject(new Error('not asked for'))).catch(() => loadTranslations(early)) : null;
earlyWords?.catch(() => undefined);

function turnPage(lang: Lang) {
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
}

/** The head of the page hides the English words while the chosen language is on the way (globals.css). */
function showWords() {
  delete document.documentElement.dataset.words;
}

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<{ lang: Lang; t: Translations }>({ lang: 'en', t: en });

  /** Counts what was asked for, so words that arrive late never replace a newer choice. */
  const turn = useRef(0);
  /** False while the page still has the English words it came with. */
  const changed = useRef(false);

  const show = useCallback((lang: Lang, words: Promise<Translations>, failed: () => void) => {
    const mine = ++turn.current;
    words
      .then((t) => {
        if (mine !== turn.current) return;
        changed.current = true;
        setState({ lang, t });
      })
      .catch(() => {
        if (mine === turn.current) failed();
      });
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Private browsing can block storage; the choice then lasts for this visit only.
      }
      // Could not download the language file (weak connection): stay on the current language.
      show(next, loadTranslations(next), () => undefined);
    },
    [show]
  );

  // Bring back the language the visitor chose last time. The head of the page has already turned the page for it,
  // and it stays like that while the words are on the way. When they do not come, the page is English again.
  useEffect(() => {
    const lang = savedLang();
    if (lang) show(lang, lang === early && earlyWords ? earlyWords : loadTranslations(lang), () => {
      turnPage('en');
      showWords();
    });
  }, [show]);

  // The direction turns together with the words, before anything is painted.
  useLayoutEffect(() => {
    if (!changed.current) return;
    turnPage(state.lang);
    showWords();
  }, [state]);

  return (
    <LanguageContext.Provider value={{ lang: state.lang, setLang, t: state.t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

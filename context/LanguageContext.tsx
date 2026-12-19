"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<{ lang: Lang; t: Translations }>({ lang: 'en', t: en });

  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing can block storage; the choice then lasts for this visit only.
    }
    loadTranslations(next)
      .then((t) => setState({ lang: next, t }))
      .catch(() => {
        // Could not download the language file (weak connection): stay on the current language.
      });
  }, []);

  // Bring back the language the visitor chose last time.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (saved && saved !== 'en' && (LANGS as string[]).includes(saved)) {
      const lang = saved as Lang;
      loadTranslations(lang)
        .then((t) => setState({ lang, t }))
        .catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.lang;
  }, [state.lang]);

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

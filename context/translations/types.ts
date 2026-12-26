import type en from './en';

export type Lang = 'en' | 'ar' | 'am' | 'om';

/** English is the pattern: a text that is missing in another language fails the type check. */
export type Translations = typeof en;

import type { Lang } from '@/context/LanguageContext';

/** The few words that every page brings along, so they are kept apart from texts.ts. Drafts: the owner approves all public wording. */

export const WAIT_TEXTS: Record<Lang, { wait: string; slow: string }> = {
  en: { wait: 'One moment…', slow: 'Your connection is slow. You can also call us.' },
  am: { wait: 'አንድ አፍታ…', slow: 'ግንኙነትዎ ዘገምተኛ ነው። ሊደውሉልንም ይችላሉ።' },
  om: { wait: 'Xiqqoo eegaa…', slow: 'Interneetiin keessan suuta jira. Nuuf bilbiluus ni dandeessu.' },
  ar: { wait: 'لحظة من فضلك…', slow: 'الاتصال بطيء. يمكنك أيضًا الاتصال بنا.' },
};

/** A page, or the whole site, did not open. */
export const BROKE_TEXTS: Record<Lang, { title: string; again: string }> = {
  en: { title: 'This page did not open.', again: 'Try again' },
  am: { title: 'ይህ ገጽ አልተከፈተም።', again: 'እንደገና ይሞክሩ' },
  om: { title: 'Fuulli kun hin banamne.', again: 'Irra deebi’aa yaalaa' },
  ar: { title: 'لم تُفتح هذه الصفحة.', again: 'حاول مرة أخرى' },
};

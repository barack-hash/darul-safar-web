import type { Lang } from '@/context/translations/types';
import { OROMO_DAYS } from './days';
import { OFFICE_HOURS } from './office';

// The opening hours as words, made from OFFICE_HOURS in lib/office.ts: change the days or times there and every page follows.
// Day names are written out here because a server and a phone do not always give the same ones.

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const NAMES: Record<Lang, string[]> = {
  en: WEEK,
  am: ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሑድ'],
  om: [...OROMO_DAYS.slice(1), OROMO_DAYS[0]],
  ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
};

const LETTERS: Record<Lang, string[]> = {
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  am: ['ሰ', 'ማ', 'ረ', 'ሐ', 'ዓ', 'ቅ', 'እ'],
  om: ['W', 'K', 'R', 'K', 'J', 'S', 'D'],
  ar: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'],
};

type Words = { range: (from: string, to: string) => string; /** After a range, so that Saturday does not look like a part of it. */ also: string; list: (days: string[]) => string; closed: (days: string) => string };
const joined = (days: string[], last: string) => (days.length < 2 ? days.join('') : `${days.slice(0, -1).join(', ')}${last}${days.at(-1)}`);

const WORDS: Record<Lang, Words> = {
  en: { range: (a, b) => `${a} to ${b}`, also: ', and ', list: (d) => joined(d, ' and '), closed: (d) => `Closed ${d}` },
  am: { range: (a, b) => `ከ${a} እስከ ${b}`, also: '፣ እንዲሁም ', list: (d) => joined(d, ' እና '), closed: (d) => `${d} ዝግ ነው` },
  om: { range: (a, b) => `${a} hanga ${b}`, also: ', akkasumas ', list: (d) => joined(d, ' fi '), closed: (d) => `${d} cufaa dha` },
  ar: { range: (a, b) => `من ${a} إلى ${b}`, also: '، و', list: (d) => joined(d, ' و'), closed: (d) => `مغلق ${d}` },
};

const isOpen = (day: number) => (OFFICE_HOURS.days as readonly string[]).includes(WEEK[day]);

/** Days next to each other become one: Monday to Thursday. Two in a row stay two names. */
function days(lang: Lang, open: boolean): string {
  const runs: number[][] = [];
  WEEK.forEach((_, day) => {
    if (isOpen(day) !== open) return;
    const run = runs.at(-1);
    if (run && run.at(-1) === day - 1) run.push(day);
    else runs.push([day]);
  });
  const names = NAMES[lang];
  const { range, also, list } = WORDS[lang];
  const ranges = runs.filter((run) => run.length > 2).map((run) => range(names[run[0]], names[run.at(-1)!]));
  const single = runs.filter((run) => run.length < 3).flat().map((day) => names[day]);
  return [list(ranges), list(single)].filter(Boolean).join(also);
}

const parts = (time: string) => time.split(':').map(Number);
const clock = (time: string, move = 0) => {
  const [hour, minute] = parts(time);
  return `${(hour + move) % 12 || 12}:${String(minute).padStart(2, '0')}`;
};
const half = (time: string) => (parts(time)[0] < 12 ? 'AM' : 'PM');

function times(lang: Lang): string {
  const { opens, closes } = OFFICE_HOURS;
  if (lang === 'ar') return `من ${clock(opens)} ${half(opens) === 'AM' ? 'صباحًا' : 'مساءً'} إلى ${clock(closes)} ${half(closes) === 'AM' ? 'صباحًا' : 'مساءً'}`;
  if (lang === 'en') return `${clock(opens)} ${half(opens)} to ${clock(closes)} ${half(closes)}`;
  // Many people in Ethiopia count the hours from sunrise: 9 in the morning is 3. Both clocks, so nobody comes at the wrong time.
  const both = `(${clock(opens)} ${half(opens)} – ${clock(closes)} ${half(closes)})`.replaceAll(' ', '\u00a0'); // stays on one line
  return lang === 'am' ? `ከጠዋቱ ${clock(opens, 6)} እስከ ቀኑ ${clock(closes, 6)} ሰዓት ${both}` : `Ganama sa'aatii ${clock(opens, 6)} hanga galgala sa'aatii ${clock(closes, 6)} ${both}`;
}

/** DRAFT wording until the owner approves it; Amharic, Afaan Oromo and Arabic until a native speaker has read them. */
export function officeHours(lang: Lang) {
  return {
    week: WEEK.map((_, day) => ({ letter: LETTERS[lang][day], open: isOpen(day) })),
    days: days(lang, true),
    times: times(lang),
    closed: WORDS[lang].closed(days(lang, false)),
  };
}

// The same rules as lib/days.ts of the pages: Gregorian calendar, 1 2 3, the language of the page. Browsers do not know the Afaan Oromo months.
const OROMO = ['Ama', 'Gur', 'Bit', 'Elb', 'Cam', 'Wax', 'Ado', 'Hag', 'Ful', 'Onk', 'Sad', 'Mud'];

/** 2027-02-02 becomes 2 Feb 2027. Anything that is not a day becomes an empty text. */
export function showDay(day: string | null, lang: string): string {
  const date = day && /^\d{4}-\d\d-\d\d$/.test(day) ? new Date(`${day}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  if (lang === 'om') return `${date.getUTCDate()} ${OROMO[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  return new Intl.DateTimeFormat(`${lang === 'en' ? 'en-GB' : lang}-u-ca-gregory-nu-latn`, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

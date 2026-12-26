// Days as text, for example 2027-02-02. No time zones: a travel day is the same day everywhere.

const pad = (n: number) => String(n).padStart(2, '0');

/** Today on the visitor's own calendar. */
export function today(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** True only for a day that exists: 2027-02-30 does not. */
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** For staff, always English: 2 Feb 2027 */
export function staffDay(day: string, withYear = true): string {
  const [year, month, date] = day.split('-').map(Number);
  return `${date} ${MONTHS[month - 1]}${withYear ? ` ${year}` : ''}`;
}

// Browsers do not know the Afaan Oromo calendar words and would show English ones. Sunday and January first.
export const OROMO_DAYS = ['Dilbata', 'Wiixata', 'Kibxata', 'Roobii', 'Kamisa', 'Jimaata', 'Sanbata'];
export const OROMO_MONTHS = ['Ama', 'Gur', 'Bit', 'Elb', 'Cam', 'Wax', 'Ado', 'Hag', 'Ful', 'Onk', 'Sad', 'Mud'];

/** For the visitor, in the language of the page. Always the Gregorian calendar and 1 2 3, as on a ticket. */
export function showDay(day: string, lang: string): string {
  if (!isDay(day)) return '';
  if (lang === 'om') {
    const [year, month, date] = day.split('-').map(Number);
    return `${date} ${OROMO_MONTHS[month - 1]} ${year}`;
  }
  try {
    return new Intl.DateTimeFormat(`${lang === 'en' ? 'en-GB' : lang}-u-ca-gregory-nu-latn`, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${day}T00:00:00Z`),
    );
  } catch {
    return staffDay(day);
  }
}

/** The day it is now in another city, for example Saturday 26 Dec. */
export function dayIn(zone: string, now: Date, lang: string): string {
  if (lang === 'om') {
    const there = new Date(`${new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone }).format(now)}T00:00:00Z`);
    return `${OROMO_DAYS[there.getUTCDay()]}, ${there.getUTCDate()} ${OROMO_MONTHS[there.getUTCMonth()]}`;
  }
  return new Intl.DateTimeFormat(`${lang === 'en' ? 'en-GB' : lang}-u-ca-gregory-nu-latn`, { weekday: 'long', day: 'numeric', month: 'short', timeZone: zone }).format(now);
}

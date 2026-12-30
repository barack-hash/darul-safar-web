// What the application form accepts. The form and the server use the same rules.

import { cleanText, isValidPhone, MAX_NAME_LENGTH } from '../booking';

export const MAX_CV_BYTES = 5 * 1024 * 1024;
export const MAX_LINKS = 3;
export const LONGEST = { name: MAX_NAME_LENGTH, phone: 40, telegram: 60, email: 120, area: 80, experience: 800, why: 800, links: 600 } as const;
/** A person needs longer than this to fill in the form. Only simple robots are faster. */
export const SHORTEST_MS = 3000;

export const EDUCATION = ['school', 'college', 'student', 'bachelor', 'master', 'other'] as const;
export type Education = (typeof EDUCATION)[number];

/** As typed in the form. `links` holds one address per line. */
export type ApplicationDraft = {
  name: string;
  phone: string;
  telegram: string;
  email: string;
  area: string;
  role: string;
  education: Education | '';
  experience: string;
  why: string;
  links: string;
};

/** Checked and tidy, ready to be saved. */
export type Application = Omit<ApplicationDraft, 'links' | 'education'> & { education: Education; links: string[] };

/** The field that is wrong. `cvLost`: the sent file is not there any more, so it must be sent again. */
export type Problem = keyof ApplicationDraft | 'cv' | 'cvBig' | 'cvType' | 'cvLost';

/** Several lines stay several lines. */
const cleanLines = (value: string): string =>
  value
    .split(/\r\n?|\n/)
    .map(cleanText)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** "@abebe", "abebe" and "t.me/abebe" are the same. null: not a Telegram name. */
export function telegramName(typed: string): string | null {
  const name = cleanText(typed).replace(/^(https?:\/\/)?(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '').replace(/\/$/, '');
  return /^[a-z][a-z0-9_]{3,31}$/i.test(name) ? `@${name}` : null;
}

const isEmail = (value: string) => /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:.]{2,}$/.test(value);

/** Only http and https. An address without the first part gets https. The server never opens these. */
export function webAddress(typed: string): string | null {
  const text = /^[a-z][a-z0-9+.-]*:/i.test(typed) ? typed : `https://${typed}`;
  if (!URL.canParse(text)) return null;
  const url = new URL(text);
  const plain = (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password && /\.[a-z0-9-]{2,}$/i.test(url.hostname);
  return plain ? url.href : null;
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');

/** Checks everything that was typed. The CV and whether the job is open are checked elsewhere. */
export function checkApplication(raw: Partial<Record<keyof ApplicationDraft, unknown>>): { problems: Problem[]; application: Application } {
  const problems: Problem[] = [];
  const name = cleanText(text(raw.name));
  const phone = cleanText(text(raw.phone));
  const area = cleanText(text(raw.area));
  const email = cleanText(text(raw.email));
  const experience = cleanLines(text(raw.experience));
  const why = cleanLines(text(raw.why));
  const typedTelegram = cleanText(text(raw.telegram));
  const telegram = typedTelegram ? telegramName(typedTelegram) : '';
  const typedLinks = text(raw.links).split(/[\s,]+/).map(cleanText).filter(Boolean);
  const links = typedLinks.map(webAddress);
  const role = text(raw.role);

  if (!name || name.length > LONGEST.name) problems.push('name');
  if (!isValidPhone(phone)) problems.push('phone');
  if (telegram === null) problems.push('telegram');
  if (email && (email.length > LONGEST.email || !isEmail(email))) problems.push('email');
  if (!area || area.length > LONGEST.area) problems.push('area');
  if (!/^[a-z0-9-]{1,60}$/.test(role)) problems.push('role');
  if (!EDUCATION.includes(raw.education as Education)) problems.push('education');
  if (experience.length > LONGEST.experience) problems.push('experience');
  if (!why || why.length > LONGEST.why) problems.push('why');
  if (links.length > MAX_LINKS || links.includes(null) || text(raw.links).length > LONGEST.links) problems.push('links');

  return {
    problems,
    application: { name, phone, telegram: telegram ?? '', email, area, role, education: raw.education as Education, experience, why, links: links.filter((link) => link !== null) },
  };
}

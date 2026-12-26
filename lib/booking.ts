// What the request forms accept. The forms and the server use the same rules.

import { addDays, isDay, staffDay } from './days';
import { isAirport, isVisaPlace, typedName } from './places';

export type BookNowService = 'Visa' | 'Flight' | 'Pilgrimage';

export const BOOK_NOW_SERVICES: BookNowService[] = ['Visa', 'Flight', 'Pilgrimage'];

/** Service names for staff, always in English so everyone reads the same words. */
export const SERVICE_NAMES_FOR_STAFF: Record<BookNowService, string> = {
  Visa: 'Visa',
  Flight: 'Flight ticket',
  Pilgrimage: 'Umrah'
};

export const MAX_NAME_LENGTH = 120;
export const MAX_PEOPLE = 99;
/** The staff portal refuses a longer line. */
export const MAX_LINE_LENGTH = 120;

// Written as codes, because these signs cannot be seen. Not in here: U+200C and U+200D, which some alphabets need inside a word.
const LINE_BREAKS = / *[\t\n\v\f\r\u0085\u2028\u2029][\t\n\v\f\r\u0085\u2028\u2029 ]*/g;
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/** What somebody typed or pasted, on one line and without hidden control signs or signs that turn text around. */
export const cleanText = (value: string): string => value.replace(LINE_BREAKS, ' ').replace(HIDDEN, '').trim();

/** Accept local and international formats: digits with optional +, spaces, dashes or brackets. */
export function isValidPhone(phone: string): boolean {
  return phone.length <= 40 && /^\+?[0-9]{8,15}$/.test(phone.replace(/[\s\-()]/g, ''));
}

export function isBookNowService(value: unknown): value is BookNowService {
  return BOOK_NOW_SERVICES.includes(value as BookNowService);
}

/* ---- The two longer forms ---- */

export const VISA_TYPES = ['Umrah', 'Work', 'Medical', 'Education', 'Tourist'] as const;
export type VisaType = (typeof VISA_TYPES)[number];

export const VISA_TIMES = ['30-days', '3-months', 'later'] as const;
export type VisaTime = (typeof VISA_TIMES)[number];
export const VISA_TIMES_FOR_STAFF: Record<VisaTime, string> = {
  '30-days': 'travel in the next 30 days',
  '3-months': 'travel within 3 months',
  later: 'travel later or next year'
};

/** `from` and `to`: an airport code, or `other:Kuwait` when the city is not in the list. `back` is empty for one way. */
export type FlightDetails = { from: string; to: string; depart: string; back: string | null; people: number };
export type VisaDetails = { place: string; type: VisaType; when: VisaTime };

export type SavedRequest = {
  name: string;
  phone: string;
  service: BookNowService;
  flight?: FlightDetails;
  visa?: VisaDetails;
  /** Hidden field that only robots fill in. */
  website: string;
};

export type FlightProblem = 'from' | 'to' | 'same' | 'depart' | 'departPast' | 'back' | 'backEarly' | 'people';

const knownPlace = (value: unknown, isCode: (code: string) => boolean): value is string =>
  typeof value === 'string' && value.length <= 80 && (isCode(value) || typedName(value) !== null);

/** Everything that is wrong with a flight request, in the order of the form. `day` is today. */
export function flightProblems(flight: Partial<Record<keyof FlightDetails, unknown>>, day: string): FlightProblem[] {
  const problems: FlightProblem[] = [];
  const { from, to, depart, back, people } = flight;
  if (!knownPlace(from, isAirport)) problems.push('from');
  if (!knownPlace(to, isAirport)) problems.push('to');
  else if (from === to) problems.push('same');
  if (!isDay(depart) || depart > addDays(day, 730)) problems.push('depart');
  else if (depart < day) problems.push('departPast');
  if (back !== null) {
    if (!isDay(back) || back > addDays(day, 1095)) problems.push('back');
    else if (isDay(depart) && back < depart) problems.push('backEarly');
  }
  if (!Number.isInteger(people) || (people as number) < 1 || (people as number) > MAX_PEOPLE) problems.push('people');
  return problems;
}

export function isVisa(visa: Partial<Record<keyof VisaDetails, unknown>>): boolean {
  return knownPlace(visa.place, isVisaPlace) && VISA_TYPES.includes(visa.type as VisaType) && VISA_TIMES.includes(visa.when as VisaTime);
}

/** Never longer than the portal accepts, and never half a letter at the end. */
function cut(line: string): string {
  if (line.length <= MAX_LINE_LENGTH) return line;
  let short = '';
  for (const letter of line) {
    if (short.length + letter.length > MAX_LINE_LENGTH - 1) break;
    short += letter;
  }
  return `${short.trimEnd()}…`;
}

/** The one short line staff read: "Flight: ADD to JED, 2 Feb 2027, back 16 Feb, 3 people" */
export function flightLine({ from, to, depart, back, people }: FlightDetails): string {
  const where = (place: string) => typedName(place) ?? place;
  const sameYear = back?.slice(0, 4) === depart.slice(0, 4);
  return cut(
    [
      `Flight: ${where(from)} to ${where(to)}`,
      staffDay(depart),
      back ? `back ${staffDay(back, !sameYear)}` : 'one way',
      people === 1 ? '1 person' : `${people} people`
    ].join(', ')
  );
}

/** "Visa: Saudi Arabia, Work, travel within 3 months". `placeName` is the English name. */
export function visaLine(visa: VisaDetails, placeName: string): string {
  return cut(`Visa: ${typedName(visa.place) ?? placeName}, ${visa.type}, ${VISA_TIMES_FOR_STAFF[visa.when]}`);
}


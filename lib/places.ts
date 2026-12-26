// Where people can fly, and the countries we help with visas. Only codes here: the names are in context/translations.

/** Airport code and country, in the order of the list. The first ones are shown on top. */
export const AIRPORTS = {
  ADD: 'ET', JED: 'SA', MED: 'SA', RUH: 'SA', DXB: 'AE', IST: 'TR', LHR: 'GB', DIR: 'ET',
  AUH: 'AE', DOH: 'QA', BAH: 'BH', MCT: 'OM', CAI: 'EG', NBO: 'KE', JNB: 'ZA', CPT: 'ZA',
  IAD: 'US', JFK: 'US', LAX: 'US', ORD: 'US', YYZ: 'CA', FRA: 'DE', CDG: 'FR', AMS: 'NL', FCO: 'IT', MAD: 'ES',
  BOM: 'IN', DEL: 'IN', DAC: 'BD', KHI: 'PK', SIN: 'SG', KUL: 'MY', BKK: 'TH', NRT: 'JP', SYD: 'AU',
} as const;
export type AirportCode = keyof typeof AIRPORTS;
export const AIRPORT_CODES = Object.keys(AIRPORTS) as AirportCode[];

/** One tap instead of a search. */
export const QUICK_AIRPORTS: AirportCode[] = ['JED', 'DXB', 'IST', 'LHR'];

/** Countries for visas. EU stands for the Schengen area. */
export const VISA_PLACES = [
  'SA', 'AE', 'TR', 'EU', 'TH', 'US', 'GB', 'CN', 'IN', 'ZA', 'KE', 'QA', 'CA', 'AU', 'JP', 'KR', 'MY', 'SG', 'EG', 'MA', 'BR', 'AR', 'CH', 'NZ',
] as const;
export type VisaPlace = (typeof VISA_PLACES)[number];
export const QUICK_VISA_PLACES: VisaPlace[] = ['SA', 'AE', 'TR', 'EU', 'TH'];

export type CountryCode = (typeof AIRPORTS)[AirportCode] | VisaPlace;

export const isAirport = (value: string): value is AirportCode => Object.hasOwn(AIRPORTS, value);
export const isVisaPlace = (value: string): value is VisaPlace => (VISA_PLACES as readonly string[]).includes(value);

/**
 * A place is a code from the lists, or `other:` and the name somebody typed, when theirs is not in the list.
 */
const OTHER = 'other:';
const MAX_PLACE = 30;
export const typedPlace = (name: string) => OTHER + cleanPlace(name);
/** The typed name, or null when it is not one that typedPlace() makes. The server refuses those. */
export function typedName(place: string): string | null {
  if (!place.startsWith(OTHER)) return null;
  const name = place.slice(OTHER.length);
  return name && cleanPlace(name) === name ? name : null;
}

/** Letters only (any alphabet), spaces, dots, dashes and apostrophes: no links, no numbers. */
export function cleanPlace(name: string): string {
  const letters = name.normalize('NFC').replace(/[^\p{L}\p{M}\u200c\u200d\s.'’-]/gu, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(letters).slice(0, MAX_PLACE).join('').trim();
}

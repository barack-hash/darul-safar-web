// What the Book Now form accepts. The form and the server use the same rules.

export type BookNowService = 'Visa' | 'Flight' | 'Pilgrimage';

export const BOOK_NOW_SERVICES: BookNowService[] = ['Visa', 'Flight', 'Pilgrimage'];

/** Service names for staff, always in English so everyone reads the same words. */
export const SERVICE_NAMES_FOR_STAFF: Record<BookNowService, string> = {
  Visa: 'Visa',
  Flight: 'Flight ticket',
  Pilgrimage: 'Umrah'
};

export const MAX_NAME_LENGTH = 120;

/** Accept local and international formats: digits with optional +, spaces, dashes or brackets. */
export function isValidPhone(phone: string): boolean {
  return phone.length <= 40 && /^\+?[0-9]{8,15}$/.test(phone.replace(/[\s\-()]/g, ''));
}

export function isBookNowService(value: unknown): value is BookNowService {
  return BOOK_NOW_SERVICES.includes(value as BookNowService);
}

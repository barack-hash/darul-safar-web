// Darul Safar contact details. Change them here and every page follows.

/** WhatsApp number that receives bookings and enquiries (digits only, with country code). */
export const WHATSAPP_NUMBER = '966509102908';

/** Phone number customers call. */
export const PHONE_E164 = '+251953914500';
export const PHONE_DISPLAY = '+251 953 914 500';

/** Office address shown in the footer. The /map short link opens it in Google Maps. */
export const OFFICE_ADDRESS = 'Torhailoch, in front of Amoudi Plaza, Addis Ababa';
export const MAP_PATH = '/map';

/**
 * Opens the Book Now form from anywhere on the site.
 * SiteShell listens for this event; pages do not need to know about the modal.
 */
export const BOOK_NOW_EVENT = 'darulsafar:book-now';
export type BookNowServiceName = 'Visa' | 'Flight' | 'Pilgrimage';

export function requestBookNow(service: BookNowServiceName): void {
  window.dispatchEvent(new CustomEvent<BookNowServiceName>(BOOK_NOW_EVENT, { detail: service }));
}

/**
 * On Air tickets and Visas the form stands on the page itself. There the main button does not open a second, empty form:
 * it sends this event, and the form goes to its first question without an answer.
 */
export const ASK_EVENT = 'darulsafar:ask';
export const requestAsk = (): void => void window.dispatchEvent(new Event(ASK_EVENT));

export const telHref = `tel:${PHONE_E164}`;

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Opens WhatsApp with a ready-to-send message.
 * In-app browsers (Telegram, Facebook, TikTok) often block new tabs,
 * so if the new tab is blocked we go there in the same tab instead.
 */
export function openWhatsApp(message?: string): void {
  const url = whatsappUrl(message);
  // With 'noopener' the browser always answers null, and this tab would leave as well.
  const tab = window.open(url, '_blank');
  if (tab) tab.opener = null;
  else window.location.href = url;
}

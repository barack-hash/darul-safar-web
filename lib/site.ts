// Darul Safar contact details. Change them here and every page follows.

/** WhatsApp number that receives bookings and enquiries (digits only, with country code). */
export const WHATSAPP_NUMBER = '966509102908';

/** Phone number customers call. */
export const PHONE_E164 = '+251953914500';
export const PHONE_DISPLAY = '+251 953 914 500';

/** Office address shown in the footer. The /map short link opens it in Google Maps. */
export const OFFICE_ADDRESS = 'Torhailoch, in front of Amoudi Plaza, Addis Ababa';
export const MAP_PATH = '/map';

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
  const win = window.open(url, '_blank', 'noopener');
  if (!win) {
    window.location.href = url;
  }
}

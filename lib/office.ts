import { COMPANY_NAME } from './cards';
import { PHONE_E164 } from './site';

const SITE_URL = 'https://www.darulsafar.com';

/** Office opening times, Addis Ababa time. Days that are not listed are closed (Friday and Sunday). */
export const OFFICE_HOURS = {
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
  opens: '09:00',
  closes: '17:00'
} as const;

/**
 * Office details in the form search engines read (schema.org).
 * Keep them the same as the Google Business Profile. The pin is also in next.config.ts (/map).
 */
export const officeJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  '@id': `${SITE_URL}/#office`,
  name: COMPANY_NAME,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  telephone: PHONE_E164,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Torhailoch, in front of Amoudi Plaza, First floor',
    addressLocality: 'Addis Ababa',
    addressCountry: 'ET'
  },
  geo: { '@type': 'GeoCoordinates', latitude: 9.0130844, longitude: 38.7173773 },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: OFFICE_HOURS.days,
      opens: OFFICE_HOURS.opens,
      closes: OFFICE_HOURS.closes
    }
  ]
};

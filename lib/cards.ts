// Business cards at www.darulsafar.com/card/<name>. NFC cards and QR codes hold that link,
// so details can change here without rewriting a card.
// Everything in this file is public: add only what the person agreed to show.

export const COMPANY_NAME = 'Darul Safar Travel & Trading';

export interface PersonCard {
  firstName: string;
  lastName: string;
  jobTitle: string;
  phones: { label: string; e164: string; display: string }[];
  emails: { label: string; address: string }[];
}

const CARDS: Record<string, PersonCard> = {
  yitbarek: {
    firstName: 'Yitbarek',
    lastName: 'Mohammed',
    jobTitle: 'Systems Architect',
    phones: [
      { label: 'Ethiopia', e164: '+251919910331', display: '+251 919 910 331' },
      { label: 'USA', e164: '+15712142186', display: '+1 571 214 2186' }
    ],
    emails: [
      { label: 'Office', address: 'info@darulsafar.com' },
      { label: 'Direct', address: 'devops@eiqora.com' }
    ]
  }
};

export const cardNames = Object.keys(CARDS);

export function findCard(name: string): PersonCard | undefined {
  return Object.hasOwn(CARDS, name) ? CARDS[name] : undefined;
}

export const escapeText = (value: string) => value.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');

/** Contact file (vCard 3.0), which iPhones and Android phones both read. */
export function toVCard(card: PersonCard, address: string): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(card.lastName)};${escapeText(card.firstName)};;;`,
    `FN:${escapeText(`${card.firstName} ${card.lastName}`)}`,
    `ORG:${escapeText(COMPANY_NAME)}`,
    `TITLE:${escapeText(card.jobTitle)}`,
    ...card.phones.map((phone) => `TEL;TYPE=CELL,VOICE:${phone.e164}`),
    ...card.emails.map((email) => `EMAIL;TYPE=INTERNET,WORK:${email.address}`),
    `ADR;TYPE=WORK:;;${escapeText(address)};;;;Ethiopia`,
    'URL:https://www.darulsafar.com',
    'END:VCARD',
    ''
  ].join('\r\n');
}

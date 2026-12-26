// Makes the "Add to Google Wallet" link for one business card.
//   GOOGLE_WALLET_ISSUER_ID=123 GOOGLE_WALLET_KEY_FILE=/path/key.json \
//   node --experimental-strip-types scripts/google-wallet-link.mjs yitbarek
// The link is signed here, on the office Mac. The key file must stay outside this
// public repository; the website only needs the finished link.
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { COMPANY_NAME, findCard } from '../lib/cards.ts';

const SITE = 'https://www.darulsafar.com';
const person = process.argv[2] ?? '';
const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID ?? '';
const keyFile = process.env.GOOGLE_WALLET_KEY_FILE ?? '';
const card = findCard(person);
if (!card) throw new Error(`No card called "${person}" in lib/cards.ts`);
if (!/^\d+$/.test(issuerId)) throw new Error('GOOGLE_WALLET_ISSUER_ID must be the number from the Google Wallet console');
if (!keyFile) throw new Error('GOOGLE_WALLET_KEY_FILE is missing');
const key = JSON.parse(readFileSync(keyFile, 'utf8'));

const text = (value) => ({ defaultValue: { language: 'en', value } });
const classId = `${issuerId}.business_card`;
const claims = {
  iss: key.client_email,
  aud: 'google',
  typ: 'savetowallet',
  iat: Math.floor(Date.now() / 1000),
  origins: [SITE],
  payload: {
    genericClasses: [{ id: classId }],
    genericObjects: [
      {
        id: `${issuerId}.card_${person}`,
        classId,
        state: 'ACTIVE',
        hexBackgroundColor: '#064e3b',
        logo: { sourceUri: { uri: `${SITE}/apple-icon.png` } },
        cardTitle: text(COMPANY_NAME),
        subheader: text(card.jobTitle),
        header: text(`${card.firstName} ${card.lastName}`),
        barcode: { type: 'QR_CODE', value: `${SITE}/card/${person}` },
        textModulesData: [
          ...card.phones.map((p, i) => ({ id: `p${i}`, header: p.label, body: p.display })),
          ...card.emails.map((e, i) => ({ id: `e${i}`, header: e.label, body: e.address }))
        ]
      }
    ]
  }
};

const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned = `${part({ alg: 'RS256', typ: 'JWT' })}.${part(claims)}`;
const jwt = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')}`;
if (jwt.length > 1800) throw new Error(`Link is too long for some browsers: ${jwt.length} of 1800`);
console.log(`https://pay.google.com/gp/v/save/${jwt}`);

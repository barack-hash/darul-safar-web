import { COMPANY_NAME, escapeText } from '@/lib/cards';
import { OFFICE_ADDRESS, PHONE_E164 } from '@/lib/site';

export const dynamic = 'force-static';

/** The office's own contact file, saved from the /tap page. */
export function GET() {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:;;;;',
    `FN:${escapeText(COMPANY_NAME)}`,
    `ORG:${escapeText(COMPANY_NAME)}`,
    'X-ABShowAs:COMPANY',
    `TEL;TYPE=WORK,VOICE:${PHONE_E164}`,
    'EMAIL;TYPE=INTERNET,WORK:info@darulsafar.com',
    `ADR;TYPE=WORK:;;${escapeText(OFFICE_ADDRESS)};;;;Ethiopia`,
    'URL:https://www.darulsafar.com',
    'END:VCARD',
    ''
  ].join('\r\n');
  return new Response(vcard, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'inline; filename="darul-safar.vcf"'
    }
  });
}

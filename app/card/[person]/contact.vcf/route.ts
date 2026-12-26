import { cardNames, findCard, toVCard } from '@/lib/cards';
import { OFFICE_ADDRESS } from '@/lib/site';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return cardNames.map((person) => ({ person }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ person: string }> }) {
  const { person } = await params;
  const card = findCard(person);
  if (!card) return new Response('Not found', { status: 404 });
  return new Response(toVCard(card, OFFICE_ADDRESS), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `inline; filename="${person}.vcf"`
    }
  });
}

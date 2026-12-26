import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Mail, MapPin, Phone, UserPlus } from 'lucide-react';
import { CardPage, CardRow } from '@/components/card/CardPage';
import { MiniStill } from '@/components/scene/MiniCrossing';
import { COMPANY_NAME, cardNames, findCard } from '@/lib/cards';
import { MAP_PATH, OFFICE_ADDRESS } from '@/lib/site';

type Props = { params: Promise<{ person: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cardNames.map((person) => ({ person }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = findCard((await params).person);
  if (!card) return {};
  return {
    title: `${card.firstName} ${card.lastName}`,
    description: `${card.jobTitle}, ${COMPANY_NAME}`,
    // Personal details: for people who were given the card, not for search engines.
    robots: { index: false, follow: false }
  };
}

export default async function PersonPage({ params }: Props) {
  const { person } = await params;
  const card = findCard(person);
  if (!card) notFound();

  return (
    <CardPage
      scene={<MiniStill className="[--mini-h:12.5rem]" />}
      title={`${card.firstName} ${card.lastName}`}
      text={card.jobTitle}
      action={
        <a href={`/card/${person}/contact.vcf`} className="btn btn-gold w-full !min-h-14 text-lg">
          <UserPlus className="h-6 w-6 shrink-0" aria-hidden />
          Save contact
        </a>
      }
    >
      {card.phones.map((phone) => (
        <CardRow key={phone.e164} href={`tel:${phone.e164}`} icon={Phone} title={phone.display} note={phone.label} />
      ))}
      {card.emails.map((email) => (
        <CardRow key={email.address} href={`mailto:${email.address}`} icon={Mail} title={email.address} note={email.label} />
      ))}
      <CardRow href={MAP_PATH} icon={MapPin} title="Find our office" note={OFFICE_ADDRESS} />
    </CardPage>
  );
}

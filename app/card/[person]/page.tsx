import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Mail, MapPin, Phone, UserPlus } from 'lucide-react';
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

const rowClass =
  'flex min-h-14 items-center gap-4 px-5 py-3 text-slate-950 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700';

export default async function CardPage({ params }: Props) {
  const { person } = await params;
  const card = findCard(person);
  if (!card) notFound();

  return (
    <div dir="ltr" lang="en" className="mx-auto w-full max-w-md px-4 pb-16 pt-6">
      <article className="overflow-hidden rounded-3xl bg-white shadow-[0_18px_55px_rgba(15,23,42,0.10)]">
        <header className="bg-emerald-900 px-6 pb-7 pt-8 text-center text-white">
          <Image src="/logo-mark-white.png" alt="" width={243} height={120} priority className="mx-auto h-16 w-auto" />
          <h1 className="mt-5 font-headline text-3xl font-extrabold tracking-tight">
            {card.firstName} {card.lastName}
          </h1>
          <p className="mt-1 text-base text-emerald-100">{card.jobTitle}</p>
          <p className="mt-3 text-sm font-semibold">{COMPANY_NAME}</p>
        </header>

        <div className="p-5">
          <a
            href={`/card/${person}/contact.vcf`}
            className="flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-emerald-700 px-6 text-lg font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <UserPlus className="h-5 w-5 shrink-0" aria-hidden />
            Save contact
          </a>
        </div>

        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {card.phones.map((phone) => (
            <li key={phone.e164}>
              <a href={`tel:${phone.e164}`} className={rowClass}>
                <Phone className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                <span>
                  <span className="block font-semibold">{phone.display}</span>
                  <span className="block text-sm text-slate-600">{phone.label}</span>
                </span>
              </a>
            </li>
          ))}
          {card.emails.map((email) => (
            <li key={email.address}>
              <a href={`mailto:${email.address}`} className={rowClass}>
                <Mail className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                <span className="min-w-0">
                  <span className="block break-words font-semibold">{email.address}</span>
                  <span className="block text-sm text-slate-600">{email.label}</span>
                </span>
              </a>
            </li>
          ))}
          <li>
            <a href={MAP_PATH} className={rowClass}>
              <MapPin className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <span>
                <span className="block font-semibold">Find our office</span>
                <span className="block text-sm text-slate-600">{OFFICE_ADDRESS}</span>
              </span>
            </a>
          </li>
        </ul>
      </article>
    </div>
  );
}

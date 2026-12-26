import type { Metadata } from 'next';
import Image from 'next/image';
import { MapPin, MessageCircle, UserPlus } from 'lucide-react';
import { COMPANY_NAME } from '@/lib/cards';
import { MAP_PATH, OFFICE_ADDRESS, whatsappUrl } from '@/lib/site';
import BookNowButton from './BookNowButton';

// Opened by the "Tap at your own risk" NFC card in the office.
export const metadata: Metadata = {
  title: 'You tapped',
  description: `${COMPANY_NAME}, Addis Ababa`,
  robots: { index: false, follow: false }
};

const rowClass =
  'flex min-h-14 items-center gap-4 px-5 py-3 text-slate-950 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700';

export default function TapPage() {
  return (
    <div dir="ltr" lang="en" className="mx-auto w-full max-w-md px-4 pb-16 pt-6">
      <article className="overflow-hidden rounded-3xl bg-white shadow-[0_18px_55px_rgba(15,23,42,0.10)]">
        <header className="bg-emerald-900 px-6 pb-8 pt-8 text-center text-white">
          <Image src="/logo-mark-white.png" alt="" width={243} height={120} priority className="mx-auto h-16 w-auto" />
          <h1 className="mt-6 text-balance font-headline text-3xl font-extrabold tracking-tight">
            Warning: you may want to travel.
          </h1>
          <p className="mt-3 text-base text-emerald-100">You tapped at your own risk. We can help with the rest.</p>
          <p className="mt-4 text-sm font-semibold">{COMPANY_NAME}</p>
        </header>

        <div className="p-5">
          <BookNowButton />
        </div>

        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          <li>
            <a href={whatsappUrl()} className={rowClass}>
              <MessageCircle className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <span className="font-semibold">Message us on WhatsApp</span>
            </a>
          </li>
          <li>
            <a href={MAP_PATH} className={rowClass}>
              <MapPin className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <span>
                <span className="block font-semibold">Find our office</span>
                <span className="block text-sm text-slate-600">{OFFICE_ADDRESS}</span>
              </span>
            </a>
          </li>
          <li>
            <a href="/tap/contact.vcf" className={rowClass}>
              <UserPlus className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <span className="font-semibold">Save our contact</span>
            </a>
          </li>
        </ul>
      </article>
    </div>
  );
}

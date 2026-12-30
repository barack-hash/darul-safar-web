"use client";

import { Clock, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { LogoMark } from '@/components/brand/LogoMark';
import { useLanguage } from '@/context/LanguageContext';
import { officeHours } from '@/lib/hours';
import { MAP_PATH, PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { PAGES } from './pages';
import { SHELL_TEXTS } from './shell-texts';
import { WhatsAppIcon } from './WhatsAppIcon';

const STAFF_PORTAL_URL = process.env.NEXT_PUBLIC_STAFF_PORTAL_URL ?? 'https://dar-al-safar.eiqora.com/login';

const way = 'flex min-h-16 items-center gap-4 rounded-2xl border border-white/15 px-4 py-3 transition-colors hover:border-white';
// Equal boxes, so the words of the three lines start at the same place.
const icon = 'grid w-7 shrink-0 place-items-center text-white';

/** The three ways to reach the office, when it is open, every page, and the staff sign-in. */
export function Footer() {
  const { lang, t } = useLanguage();
  const text = SHELL_TEXTS[lang];
  const hours = officeHours(lang);
  return (
    <footer className="on-dark bg-night text-white">
      <div className="wrap pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-12 lg:pb-10 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <LogoMark size={88} title="Darul Safar" className="h-[88px] w-auto" />
            <p className="mt-4 h-card">Darul Safar</p>
            <p className="mt-1 max-w-sm text-white/75">{text.tagline}</p>
          </div>
          <ul className="grid gap-3">
            <li>
              <a href={whatsappUrl('Salam Darul Safar, I have a question.')} target="_blank" rel="noopener noreferrer" data-guide="land" className={way}>
                <span className={icon}>
                  <WhatsAppIcon className="h-7 w-7" />
                </span>
                <span className="font-semibold">{text.whatsapp}</span>
              </a>
            </li>
            <li>
              <a href={telHref} className={way}>
                <span className={icon}>
                  <Phone className="h-6 w-6" aria-hidden />
                </span>
                <span className="font-semibold">
                  {text.call}{' '}
                  <span dir="ltr" className="whitespace-nowrap">
                    {PHONE_DISPLAY}
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={MAP_PATH} target="_blank" rel="noopener noreferrer" className={way}>
                <span className={icon}>
                  <MapPin className="h-6 w-6" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{text.map}</span>
                  <span className="block text-white/75">{t.contact.address}</span>
                </span>
              </a>
            </li>
            <li className="flex items-center gap-4 px-4 py-2" data-office-hours>
              <span className={icon}>
                <Clock className="h-6 w-6" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{hours.times}</span>
                <span className="block text-white/75">{hours.days}</span>
                <span className="block text-white/75">{hours.closed}</span>
              </span>
            </li>
          </ul>
        </div>

        <nav className="mt-10 flex flex-wrap gap-x-7 border-t border-white/15 pt-4">
          {PAGES.map(({ key, href }) => (
            <Link key={key} href={href} className="inline-flex min-h-11 min-w-11 items-center font-semibold text-white/90 hover:text-white">
              {t.nav[key]}
            </Link>
          ))}
          <Link href="/careers" className="inline-flex min-h-11 min-w-11 items-center font-semibold text-white/90 hover:text-white">
            {text.careers}
          </Link>
          <Link href="/privacy" className="inline-flex min-h-11 min-w-11 items-center font-semibold text-white/90 hover:text-white">
            {text.privacy}
          </Link>
        </nav>
        <div className="flex flex-col text-small text-white/70 lg:flex-row lg:items-center lg:justify-between">
          <span>{t.footer.copyright}</span>
          <a href={STAFF_PORTAL_URL} className="inline-flex min-h-11 min-w-11 items-center hover:text-white">
            {t.nav.staffSignIn}
          </a>
        </div>
      </div>
    </footer>
  );
}

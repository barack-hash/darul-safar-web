"use client";

import { ArrowLeftRight, ArrowRight, ListChecks, MapPin, MapPinCheck, Phone, Plane, PlaneTakeoff } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Crossing from '@/components/scene/Crossing';
import Guide from '@/components/scene/Guide';
import Water from '@/components/scene/Water';
import water from '@/components/scene/water.module.css';
import type { PictureName } from '@/components/scene/contracts';
import OfficeHours from '@/components/ui/OfficeHours';
import Photo from '@/components/ui/Photo';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import RouteSteps from '@/components/RouteSteps';
import { useLanguage } from '@/context/LanguageContext';
import { MAP_PATH, PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';

/** A way into one of the three services: a picture, and the words under or beside it (never on it). When the plane of the logo is beside it (data-near, set by the guide), it answers softly: its title turns ocean teal and its arrow moves a little. */
function Door({ href, picture, title, text, big = false }: { href: string; picture: PictureName; title: string; text: string; big?: boolean }) {
  return (
    <Link href={href} data-guide="need" data-way="grow" className={`group block rounded-3xl ${big ? 'lg:flex lg:h-full lg:flex-col' : 'grid grid-cols-[7.5rem_1fr] items-center gap-4 sm:grid-cols-[12rem_1fr] sm:gap-6 lg:grid-cols-1 lg:gap-0'}`}>
      <Photo
        name={picture}
        alt=""
        sizes={big ? '(max-width: 1024px) 100vw, 680px' : '(max-width: 640px) 120px, (max-width: 1024px) 192px, 440px'}
        className={`rounded-3xl ${big ? 'aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:min-h-80 lg:flex-1' : 'aspect-square sm:aspect-[4/3] lg:aspect-[2/1]'}`}
      />
      <span className={`block min-w-0 ${big ? 'pt-4' : 'lg:pt-4'}`}>
        <span className="flex items-center gap-2.5">
          <span className={`transition-colors duration-500 group-data-[near]:text-green h-card`}>{title}</span>
          <ArrowRight className="h-5 w-5 shrink-0 text-green transition-transform duration-500 group-hover:translate-x-1 group-data-[near]:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1 rtl:group-data-[near]:-translate-x-1.5" aria-hidden />
        </span>
        <span className="mt-1 block text-ink-2">{text}</span>
      </span>
    </Link>
  );
}

function ToolLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link href={href} className="group flex min-h-16 items-center gap-4 border-b border-line py-3 text-lead font-bold transition-colors hover:text-green-deep">
      <span className="text-green">{icon}</span>
      <span className="min-w-0 flex-1">{children}</span>
      <ArrowRight className="h-5 w-5 shrink-0 text-green transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
    </Link>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const text = t.home;

  return (
    <>
      <Water />
      <Guide />
      <Crossing labels={text.scene}>
        <div className="wrap relative pb-6 pt-2 lg:pb-10">
          <h1 className="h-hero max-w-[21ch]">{text.title}</h1>
          <p className="mt-3 max-w-read text-lead">{text.sub}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappUrl(t.say.hello)} target="_blank" rel="noopener noreferrer" className="btn btn-green">
              <WhatsAppIcon className="h-6 w-6 shrink-0" />
              {t.contact.whatsapp}
            </a>
            <a href={telHref} className="btn btn-line">
              <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
              {t.contact.call}
            </a>
          </div>
        </div>
      </Crossing>

      <section className="wrap section">
        <h2 className="h-section">{text.needs}</h2>
        <div className="mt-7 grid gap-8 lg:mt-10 lg:grid-cols-[1.55fr_1fr] lg:gap-12">
          <Door big href="/pilgrimage" picture="service-umrah" title={text.umrah.title} text={text.umrah.text} />
          <div className="grid gap-6 lg:gap-10">
            <Door href="/ticketing" picture="service-flights" title={text.flights.title} text={text.flights.text} />
            <Door href="/visas" picture="service-visas" title={text.visas.title} text={text.visas.text} />
          </div>
        </div>
      </section>

      {/* With the water of the page (Water.tsx) this quiet area is the water itself; without it, it keeps its plain colour */}
      <section data-water="pool" className={`bg-green-soft ${water.pool}`}>
        <div className="wrap section">
          <h2 className="h-section">{text.how.title}</h2>
          <p className="mt-2 max-w-read text-lead text-ink-2">{text.how.sub}</p>
          <div className="mt-10 lg:mt-14">
            <RouteSteps
              steps={[
                { ...text.how.ask, icon: WhatsAppIcon },
                { ...text.how.options, icon: ListChecks },
                { ...text.how.confirm, icon: MapPinCheck },
                { ...text.how.travel, icon: PlaneTakeoff },
              ]}
            />
          </div>
        </div>
      </section>

      {/* The office, on the same quiet colour as the steps above: a drawn map, with the address and the way there on it */}
      <section data-water="pool" className={`bg-green-soft lg:relative ${water.pool}`}>
        {/* data-pin: where the pin is in each drawing of the map (across, down, height of the pin), for the plane that comes down at it (Guide) */}
        <div className="relative" data-guide="pin" data-pin-wide="0.6406 0.5347 0.0944" data-pin-phone="0.5 0.5303 0.103">
          <Photo name="office-map" alt={text.office.drawing} sizes="100vw" className="h-64 max-lg:[mask-image:linear-gradient(#000_55%,transparent)] sm:h-80 lg:h-[37rem]" />
          <p className="absolute end-3 top-3 rounded-full bg-white/90 px-3 py-1 text-small text-ink-2 lg:bottom-4 lg:end-6 lg:top-auto">{text.office.scale}</p>
        </div>
        <div className="wrap lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center">
          <div className="pointer-events-auto relative -mt-16 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8 lg:mt-0 lg:w-[26rem]">
            <h2 className="h-card">{text.office.title}</h2>
            <p className="mt-3 text-lead text-ink-2">
              {t.contact.address}
            </p>
            <OfficeHours />
            <div className="mt-6 grid gap-3">
              <a href={MAP_PATH} target="_blank" rel="noopener noreferrer" className="btn btn-green">
                <MapPin className="h-5 w-5 shrink-0" aria-hidden />
                {text.office.map}
              </a>
              <a href={telHref} className="btn btn-line">
                <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
                <span>
                  <span className="sr-only">{t.contact.call} </span>
                  <span dir="ltr" className="whitespace-nowrap">
                    {PHONE_DISPLAY}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section data-guide="tools" className="wrap grid gap-4 py-14 lg:grid-cols-[1fr_1.55fr] lg:gap-12 lg:py-24">
        <h2 className="h-section">{text.tools.title}</h2>
        <div className="border-t border-line">
          <ToolLink href="/tools?tool=flight" icon={<Plane className="h-6 w-6" aria-hidden />}>
            {text.tools.track}
          </ToolLink>
          <ToolLink href="/tools?tool=money" icon={<ArrowLeftRight className="h-6 w-6" aria-hidden />}>
            {text.tools.convert}
          </ToolLink>
        </div>
      </section>
    </>
  );
}

"use client";

import { Search, ThumbsUp } from 'lucide-react';
import Image from 'next/image';
import { useMemo, type CSSProperties } from 'react';
import BoardingPass from '@/components/scene/BoardingPass';
import Sky from '@/components/scene/Sky';
import sky from '@/components/scene/sky.module.css';
import css from '@/components/scene/boarding-pass.module.css';
import type { PassPlace } from '@/components/scene/contracts';
import PageHero from '@/components/ui/PageHero';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { isAirport, typedName } from '@/lib/places';
import { requestAsk } from '@/lib/site';
import FlightForm, { EMPTY_FLIGHT } from './forms/FlightForm';
import { useDraft } from './forms/requests';
import RouteSteps from './RouteSteps';
import ContactPanel from './ui/ContactPanel';

// Names and web addresses of the airlines are never translated. Each logo has its own height, so all four look equally large.
const AIRLINES = [
  { name: 'Ethiopian Airlines', logo: '/ethiopian.png', height: '4.75rem', url: 'https://www.ethiopianairlines.com/' },
  { name: 'Qatar Airways', logo: '/qatar.png', height: '2.5rem', url: 'https://www.qatarairways.com/' },
  { name: 'Saudia', logo: '/saudia.png', height: '2.25rem', url: 'https://www.saudia.com/' },
  { name: 'Emirates', logo: '/emirates.png', height: '4.5rem', url: 'https://www.emirates.com/' },
];

export default function TicketingPage() {
  const { lang, t } = useLanguage();
  const text = t.flights;
  const { draft, change, forget, clear } = useDraft('flight', EMPTY_FLIGHT);

  const place = (value: string): PassPlace => (isAirport(value) ? { code: value, city: t.cities[value] } : typedName(value) ? { code: '', city: typedName(value)! } : null);
  const labels = useMemo(
    () => ({ ...text.pass, from: text.from, to: text.to, leave: text.leave, back: text.back, people: text.people, name: t.form.name }),
    [t, text],
  );

  const steps = [
    { ...text.next.send, icon: WhatsAppIcon },
    { ...text.next.look, icon: Search },
    { ...text.next.choose, icon: ThumbsUp },
  ];

  return (
    <>
      {/* The sky of the top picture comes alive and runs on behind the page. Without it the page is as it was. */}
      <Sky form="flight-inquiry" />
      <PageHero light picture="ticketing-day" alt="" title={text.title} subtitle={text.sub} low className="pb-28 md:pb-40 lg:pb-28">
        <></>
      </PageHero>

      {/* The pass lies over the picture and fills in while somebody writes. On a wide screen it stays beside the form down to its button, so nothing else may stand in its column; on smaller ones a slim pass follows under the menu. */}
      <section className="wrap relative z-10 grid grid-cols-[minmax(0,1fr)] gap-6 pb-16 md:gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-x-14 lg:pb-24">
        <div className="contents lg:order-2 lg:-mt-24 lg:block">
          <div className="lg:sticky lg:top-24">
            {/* It looks like something to fill in, so a press on it goes to the first open question. With the keyboard the form itself comes next. */}
            <div onClick={requestAsk} className="-mt-28 cursor-pointer md:-mt-36 lg:mt-0">
              <BoardingPass
                from={place(draft.from)}
                to={place(draft.to)}
                depart={draft.depart}
                back={draft.oneWay ? null : draft.back}
                people={draft.people}
                name={draft.name.trim()}
                labels={labels}
                lang={lang}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                along="flight-inquiry"
              />
            </div>
          </div>
        </div>
        <div id="flight-inquiry" data-request-form className={`${css.form} ${sky.glass} lg:order-1 lg:-mt-16 lg:self-start lg:rounded-3xl lg:bg-white lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line`}>
          <h2 className="sr-only">{text.form}</h2>
          <FlightForm draft={draft} change={change} forget={forget} clear={clear} />
        </div>
        <div className="border-t border-line pt-12 lg:order-3 lg:col-span-2 lg:mt-10 lg:border-0 lg:pt-0">
          <h2 className="h-card mb-6 lg:mb-8">{text.next.title}</h2>
          <div className="lg:hidden">
            <RouteSteps down steps={steps} />
          </div>
          <div className="hidden lg:block">
            <RouteSteps steps={steps} />
          </div>
        </div>
      </section>

      <section className="border-t border-line">
       <div className="wrap py-14 lg:py-20">
        <h2 className="h-card">{text.airlines}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {AIRLINES.map((airline) => (
            <li key={airline.name}>
              <a href={airline.url} target="_blank" rel="noopener noreferrer" aria-label={airline.name} className={`${sky.box} flex h-28 items-center justify-center rounded-2xl border border-line px-3 transition-colors hover:border-green lg:h-32`}>
                <span className="relative block h-(--logo) w-full lg:h-[calc(var(--logo)*1.15)]" style={{ '--logo': airline.height } as CSSProperties}>
                  <Image src={airline.logo} alt="" fill className="object-contain" sizes="160px" />
                </span>
              </a>
            </li>
          ))}
        </ul>
       </div>
      </section>

      {/* The box only gives the style sheet of the sky a hold on this area: with the live sky it shines through a little. */}
      <div className={sky.talk}>
        <ContactPanel title={text.ask.title} text={text.ask.text} message={t.say.hello} quiet />
      </div>
    </>
  );
}

"use client";

import { BookUser, Camera, Check, FileText, Files, Landmark, MapPinned, MessagesSquare, Signpost, type LucideIcon } from 'lucide-react';
import Passport from '@/components/scene/Passport';
import PageHero from '@/components/ui/PageHero';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import en from '@/context/translations/en';
import { isVisaPlace, typedName } from '@/lib/places';
import { whatsappUrl } from '@/lib/site';
import { useDraft, useSending } from './forms/requests';
import VisaForm, { EMPTY_VISA, visaPlaceForStaff, visaStage, type VisaDraft } from './forms/VisaForm';
import RouteSteps from './RouteSteps';
import ContactPanel from './ui/ContactPanel';

type SetName = keyof typeof en.visas.papers.sets;

/** Which list of papers belongs to a country and a kind of visa. */
function papersFor({ place, type }: Pick<VisaDraft, 'place' | 'type'>): SetName {
  if (place === 'SA' && type === 'Umrah') return 'saudiUmrah';
  if (place === 'SA' && type === 'Work') return 'saudiWork';
  if (place === 'AE' && type === 'Tourist') return 'dubaiTourist';
  if (place === 'EU') return 'schengen';
  return 'general';
}

const PAPERS: [name: 'passport' | 'photos' | 'money' | 'other', icon: LucideIcon][] = [
  ['passport', BookUser],
  ['photos', Camera],
  ['money', Landmark],
  ['other', Files],
];

export default function VisaPage() {
  const { t } = useLanguage();
  const text = t.visas;
  const { draft, change, forget, clear } = useDraft('visa', EMPTY_VISA);
  const sending = useSending('visa', forget);
  const stage = visaStage(draft);
  const country = isVisaPlace(draft.place) ? t.visaPlaces[draft.place] : typedName(draft.place);

  const setName = papersFor(draft);
  const exact = setName !== 'general';
  const words = (all: typeof en.visas, name: (typeof PAPERS)[number][0]) => (name === 'passport' ? all.papers.passportText : all.papers.sets[setName][name]);

  const question = [
    t.say.papers,
    draft.place ? `Country: ${visaPlaceForStaff(draft.place)}` : '',
    draft.type ? `Visa: ${draft.type}` : '',
    ...PAPERS.map(([name]) => `${draft.have.includes(name) ? '✓' : '-'} ${en.visas.papers[name]}: ${words(en.visas, name)}`),
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <>
      <PageHero picture="visas-hero" alt="" title={text.title} subtitle={text.sub} className="pb-36 lg:pb-28">
        <></>
      </PageHero>

      <section className="wrap relative z-10 grid gap-8 pb-14 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-x-14 lg:pb-24">
        <div className="contents lg:order-2 lg:-mt-24 lg:block">
          <div className="-mt-32 lg:mt-0">
            <Passport stage={stage} country={country ?? null} kind={draft.type && text.types[draft.type]} sent={sending.state === 'saved'} labels={text.passport} />
          </div>

          <div id="visa-papers" className="order-2 scroll-mt-24 border-t border-line pt-10 lg:mt-10 lg:border-0 lg:px-1 lg:pt-0">
            <h2 className="h-section">{text.papers.title}</h2>
            <p aria-live="polite" className="mt-1.5 font-semibold text-green-deep">
              {exact && country ? [country, draft.type && text.types[draft.type]].filter(Boolean).join(' · ') : text.papers.general}
            </p>
            <p className="mt-1 text-ink-2">{text.papers.hint}</p>
            <ul className="mt-4">
              {PAPERS.map(([name, Icon]) => {
                const have = draft.have.includes(name);
                return (
                  <li key={name} className="border-b border-line">
                    <label className="flex cursor-pointer items-start gap-3.5 py-3.5">
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={have}
                        onChange={() => change({ have: have ? draft.have.filter((one) => one !== name) : [...draft.have, name] })}
                      />
                      <span
                        aria-hidden
                        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green ${have ? 'border-green bg-green text-white' : 'border-line-strong'}`}
                      >
                        {have ? <Check className="h-5 w-5" strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{text.papers[name]}</span>
                        <span className="block text-ink-2">{words(text, name)}</span>
                      </span>
                      <Icon className="mt-0.5 h-6 w-6 shrink-0 text-green" strokeWidth={1.75} aria-hidden />
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-ink-2">{text.papers.changes}</p>
            <a href={whatsappUrl(question)} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-4">
              <WhatsAppIcon className="h-6 w-6 shrink-0 text-green" />
              {text.papers.ask}
            </a>
          </div>
        </div>

        <div id="visa-inquiry" data-request-form className="order-1 scroll-mt-24 lg:-mt-16 lg:self-start lg:rounded-3xl lg:bg-white lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line">
          <VisaForm draft={draft} change={change} clear={clear} sending={sending} />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap section">
          <h2 className="h-section mb-10 lg:mb-14">{text.how.title}</h2>
          <RouteSteps
            steps={[
              { ...text.how.tell, icon: MapPinned },
              { ...text.how.collect, icon: FileText },
              { ...text.how.check, icon: MessagesSquare },
              { ...text.how.next, icon: Signpost },
            ]}
          />
        </div>
      </section>

      <ContactPanel title={text.ask.title} text={text.ask.text} message={t.say.visa} quiet />
    </>
  );
}

"use client";

import { BookUser, Camera, Check, FileText, Files, Landmark, MapPinned, Minus, MessagesSquare, Signpost, type LucideIcon } from 'lucide-react';
import Passport from '@/components/scene/Passport';
import book from '@/components/scene/passport.module.css';
import PageHero from '@/components/ui/PageHero';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import en from '@/context/translations/en';
import { isVisaPlace, typedName } from '@/lib/places';
import { requestAsk, whatsappUrl } from '@/lib/site';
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

/** Papers that this visa does not ask for. They stay in the list, with a line instead of a box, and are not counted. */
const NOT_NEEDED: Partial<Record<SetName, string[]>> = { saudiUmrah: ['money'], saudiWork: ['money'] };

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
  const needed = (name: string) => !NOT_NEEDED[setName]?.includes(name);
  const words = (all: typeof en.visas, name: (typeof PAPERS)[number][0]) => (name === 'passport' ? all.papers.passportText : all.papers.sets[setName][name]);

  const question = [
    t.say.papers,
    draft.place ? `Country: ${visaPlaceForStaff(draft.place)}` : '',
    draft.type ? `Visa: ${draft.type}` : '',
    ...PAPERS.map(([name]) => `${needed(name) && draft.have.includes(name) ? '✓' : '-'} ${en.visas.papers[name]}: ${words(en.visas, name)}`),
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <>
      <PageHero light picture="visas-day" alt="" title={text.title} subtitle={text.sub} low className="pb-28 md:pb-36 lg:pb-28">
        <></>
      </PageHero>

      {/* The passport lies on the table of the picture. On a wide screen it stays beside the form and the papers, so nothing else may stand in its column; on smaller ones a slim strip follows under the menu. */}
      <section className="wrap relative z-10 grid grid-cols-[minmax(0,1fr)] gap-5 pb-14 md:gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-x-14 lg:pb-24">
        <div className="contents lg:order-2 lg:-mt-24 lg:block">
          <div className="lg:sticky lg:top-24">
            {/* A press on the passport goes to the first open question. With the keyboard the form itself comes next. */}
            <div onClick={requestAsk} className="-mt-28 cursor-pointer md:-mt-32 lg:mt-0">
              <Passport stage={stage} country={country ?? null} kind={draft.type && text.types[draft.type]} sent={sending.state === 'saved'} labels={text.passport} along="visa-inquiry" />
            </div>
          </div>
        </div>

        <div className="contents lg:order-1 lg:-mt-16 lg:block">
        <div id="visa-inquiry" data-request-form className={`${book.form} lg:rounded-3xl lg:bg-white lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line`}>
          <h2 className="sr-only">{text.send}</h2>
          <VisaForm papers={PAPERS.filter(([name]) => needed(name)).length} draft={draft} change={change} clear={clear} sending={sending} />
        </div>

        <div id="visa-papers" className="border-t border-line pt-8 lg:mt-8 lg:rounded-3xl lg:border-0 lg:bg-white lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line">
          <h2 id="visa-papers-title" tabIndex={-1} className="h-section outline-none">{text.papers.title}</h2>
          <p aria-live="polite" className="mt-1.5 font-semibold text-green-deep">
            {exact && country ? [country, draft.type && text.types[draft.type]].filter(Boolean).join(' · ') : text.papers.general}
          </p>
          <p className="mt-1 text-ink-2">{text.papers.hint}</p>
          <ul className="mt-4">
            {PAPERS.map(([name, Icon]) => {
              const have = draft.have.includes(name);
              const about = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{text.papers[name]}</span>
                    <span className="block text-ink-2">{words(text, name)}</span>
                  </span>
                  <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${needed(name) ? 'text-green' : 'text-muted'}`} strokeWidth={1.75} aria-hidden />
                </>
              );
              if (!needed(name))
                return (
                  <li key={name} className="flex items-start gap-3.5 border-b border-line py-3.5">
                    <span aria-hidden className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center text-muted">
                      <Minus className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    {about}
                  </li>
                );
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
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green ${have ? 'border-green bg-green text-white' : 'border-field'}`}
                    >
                      {have ? <Check className="h-5 w-5" strokeWidth={3} /> : null}
                    </span>
                    {about}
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

"use client";

import { ArrowDown, BriefcaseBusiness, Check, FileText, GraduationCap, HeartPulse, Luggage, MoonStar, Phone, Search, UserRound, type LucideIcon } from 'lucide-react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import en from '@/context/translations/en';
import { cleanText, isValidPhone, isVisa, VISA_TIMES, VISA_TIMES_FOR_STAFF, VISA_TYPES, type VisaTime, type VisaType } from '@/lib/booking';
import { isVisaPlace, QUICK_VISA_PLACES, typedName, VISA_PLACES } from '@/lib/places';
import { focusFirstProblem, NameField, PhoneField, RobotField, SendButton } from './fields';
import { ask, show, useAsk } from './jump';
import { PlaceSheet } from './PlaceSheet';
import type { useSending } from './requests';
import { SentPanel } from './SentPanel';

export type VisaDraft = { place: string; type: VisaType | ''; when: VisaTime | ''; name: string; phone: string; have: string[] };
export const EMPTY_VISA: VisaDraft = { place: '', type: '', when: '', name: '', phone: '', have: [] };

const ICONS: Record<VisaType, LucideIcon> = { Umrah: MoonStar, Work: BriefcaseBusiness, Medical: HeartPulse, Education: GraduationCap, Tourist: Luggage };

/** For staff, always in English. */
export const visaPlaceForStaff = (place: string) => (isVisaPlace(place) ? en.visaPlaces[place] : typedName(place) ?? '');

/** How many steps are finished: country, visa and time, name and phone. */
export function visaStage(draft: VisaDraft): 0 | 1 | 2 | 3 {
  if (!draft.place) return 0;
  if (!draft.type || !draft.when) return 1;
  return cleanText(draft.name) && isValidPhone(cleanText(draft.phone)) ? 3 : 2;
}

const choice = (on: boolean) =>
  `rounded-2xl border-[1.5px] text-start font-semibold leading-snug transition-colors ${on ? 'border-green bg-green-soft text-green-deep' : 'border-line-strong bg-white hover:border-green'}`;

function Step({ n, title, open, done, action, note, children }: { n: number; title: string; open: boolean; done: boolean; action?: ReactNode; note?: ReactNode; children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <section data-question aria-labelledby={`visa-step-${n}`} className="-scroll-mt-4 border-t border-line py-6 first:scroll-mt-0 first:border-0 first:pt-0 last:pb-0">
      <div className="flex min-h-11 items-center gap-4">
        <span aria-hidden className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 text-lg font-bold ${done ? 'border-green bg-green text-white' : open ? 'border-green text-green' : 'border-line-strong text-muted'}`}>
          {done ? <Check className="h-6 w-6" /> : n}
        </span>
        <h3 id={`visa-step-${n}`} tabIndex={-1} className={`h-card min-w-0 flex-1 outline-none ${open || done ? '' : 'text-muted'}`}>
          <span className="sr-only">{t.visas.step.replace('{n}', String(n))}: </span>
          {title}
        </h3>
        {action}
      </div>
      {note}
      {open ? <div className="mt-4 md:mt-5">{children}</div> : null}
    </section>
  );
}

type Props = { /** how many papers the list below asks for */ papers: number; draft: VisaDraft; change: (part: Partial<VisaDraft>) => void; clear: () => void; sending: ReturnType<typeof useSending> };

/** One step at a time: the country, then the visa and the time, then who is asking. */
export default function VisaForm({ papers, draft, change, clear, sending }: Props) {
  const { t } = useLanguage();
  const text = t.visas;
  const form = useRef<HTMLFormElement>(null);
  const [searching, setSearching] = useState(false);
  const [changing, setChanging] = useState(false);
  const [tried, setTried] = useState(false);
  const [website, setWebsite] = useState('');
  const { state, message, send, retry, reset } = sending;
  const stage = visaStage(draft);

  const options = useMemo(() => VISA_PLACES.map((code) => ({ value: code, name: t.visaPlaces[code], also: en.visaPlaces[code] })), [t]);
  const placeName = isVisaPlace(draft.place) ? t.visaPlaces[draft.place] : typedName(draft.place);

  const goTo = (n: number) =>
    window.requestAnimationFrame(() => {
      const title = document.getElementById(`visa-step-${n}`);
      title?.focus({ preventScroll: true });
      show(title?.closest('[data-question]') ?? null);
    });

  // The first question without an answer; after the last one, the button. After sending: what happened.
  useAsk(() => {
    const find = (id: string) => document.getElementById(id);
    if (state !== 'idle') return show(find('visa-inquiry'));
    if (!draft.place || changing) return ask(form.current?.querySelector('button') ?? null);
    if (!draft.type) return ask(find('visa-types')?.querySelector('button') ?? null);
    if (!draft.when) return ask(find('visa-times')?.querySelector('button') ?? null);
    if (!cleanText(draft.name)) return ask(find('visa-name'));
    if (!isValidPhone(cleanText(draft.phone))) return ask(find('visa-phone'));
    ask(form.current?.querySelector<HTMLElement>('[type=submit]') ?? null);
  });

  const amount = papers === 1 ? 'one' : papers === 2 ? 'two' : papers <= 10 ? 'few' : 'many';
  // English says "the United States".
  const countText = text.papers.count[amount].replace('{n}', String(papers)).replace('{country}', (placeName ?? '').replace(/^United /, 'the United '));
  const showPapers = () => {
    document.getElementById('visa-papers-title')?.focus({ preventScroll: true });
    show(document.getElementById('visa-papers'));
  };

  const pickPlace = (place: string) => {
    // Umrah visas are only for Saudi Arabia. The ticks belong to the list of the old country.
    change({ place, type: draft.type === 'Umrah' && place !== 'SA' ? '' : draft.type, have: place === draft.place ? draft.have : [] });
    setSearching(false);
    setChanging(false);
    goTo(2);
  };
  const pick = (part: Partial<VisaDraft>) => {
    change(part);
    if (stage === 1 && (part.type || draft.type) && (part.when || draft.when)) goTo(3);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = cleanText(draft.name);
    const phone = cleanText(draft.phone);
    const visa = { place: draft.place, type: draft.type as VisaType, when: draft.when as VisaTime };
    if (!isVisa(visa)) return;
    if (!name || !isValidPhone(phone)) {
      setTried(true);
      focusFirstProblem(form.current);
      return;
    }
    setTried(false);
    send(
      { name, phone, service: 'Visa', visa, website },
      [t.say.visa, `Country: ${visaPlaceForStaff(visa.place)}`, `Visa: ${visa.type}`, `When: ${VISA_TIMES_FOR_STAFF[visa.when]}`, `Name: ${name}`, `Phone: ${phone}`].join('\n'),
    );
  };

  if (state !== 'idle')
    return (
      <SentPanel
        state={state}
        message={message}
        onRetry={retry}
        onChange={() => {
          if (state === 'saved') clear();
          reset();
        }}
      />
    );

  const choosing = !draft.place || changing;

  return (
    <>
      <form ref={form} onSubmit={submit} noValidate>
        <Step
          n={1}
          title={!choosing && placeName ? placeName : text.where}
          open={choosing}
          done={!choosing}
          action={
            choosing ? null : (
              <button type="button" onClick={() => setChanging(true)} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end font-semibold text-green-deep underline decoration-2 underline-offset-4 hover:text-green">
                {text.change}
                <span className="sr-only"> ({text.where})</span>
              </button>
            )
          }
          note={
            choosing || !placeName ? null : (
              <button type="button" onClick={showPapers} className="mt-2 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-green-soft px-4 py-2 text-start font-semibold leading-snug text-green-deep transition-colors hover:bg-[#d3ebdf]">
                <FileText className="h-6 w-6 shrink-0 text-green" strokeWidth={1.75} aria-hidden />
                <span className="min-w-0 flex-1">{countText}</span>
                <ArrowDown className="h-5 w-5 shrink-0 text-green" aria-hidden />
              </button>
            )
          }
        >
          <ul className="grid grid-cols-2 gap-2.5">
            {QUICK_VISA_PLACES.map((code) => (
              <li key={code}>
                <button type="button" aria-pressed={draft.place === code} onClick={() => pickPlace(code)} className={`${choice(draft.place === code)} flex min-h-16 w-full items-center gap-1.5 px-2 py-2 text-[15px] min-[380px]:gap-2 min-[380px]:px-2.5 min-[380px]:text-base sm:gap-3 sm:px-3`}>
                  <span aria-hidden className="code grid h-9 w-9 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-green/40 text-[13px] text-green sm:h-11 sm:w-11 sm:text-[15px]">
                    {code}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{t.visaPlaces[code]}</span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setSearching(true)} aria-haspopup="dialog" className={`${choice(false)} flex min-h-16 w-full items-center gap-1.5 px-2 py-2 text-[15px] min-[380px]:gap-2 min-[380px]:px-2.5 min-[380px]:text-base sm:gap-3 sm:px-3`}>
                <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-soft text-green sm:h-11 sm:w-11">
                  <Search className="h-5 w-5" />
                </span>
                {text.otherCountry}
              </button>
            </li>
          </ul>
        </Step>

        <Step n={2} title={text.what} open={!choosing} done={stage >= 2 && !choosing}>
          <ul id="visa-types" className={`grid grid-cols-2 gap-2.5 ${draft.place === 'SA' ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
            {VISA_TYPES.filter((type) => type !== 'Umrah' || draft.place === 'SA').map((type) => {
              const Icon = ICONS[type];
              return (
                <li key={type} className={type === 'Umrah' ? 'col-span-2' : ''}>
                  <button type="button" aria-pressed={draft.type === type} onClick={() => pick({ type })} className={`${choice(draft.type === type)} flex min-h-24 w-full flex-col justify-between gap-2 p-3.5`}>
                    <Icon className="h-7 w-7 text-green" strokeWidth={1.75} aria-hidden />
                    {text.types[type]}
                  </button>
                </li>
              );
            })}
          </ul>
          <div data-question className="mt-6">
            <p id="visa-when" className="label">
              {text.when}
            </p>
            <ul id="visa-times" aria-labelledby="visa-when" className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              {VISA_TIMES.map((when) => (
                <li key={when}>
                  <button type="button" aria-pressed={draft.when === when} onClick={() => pick({ when })} className={`${choice(draft.when === when)} min-h-12 w-full px-4 py-2.5`}>
                    {text.times[when]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Step>

        {/* Never a tick here: only the message after sending says that it is done. */}
        <Step n={3} title={text.reach} open={!choosing && stage >= 2} done={false}>
          <div className="grid gap-5 sm:grid-cols-2">
            <NameField id="visa-name" label={t.form.name} icon={UserRound} value={draft.name} onChange={(name) => change({ name })} error={tried && !cleanText(draft.name) ? t.form.nameMissing : undefined} />
            <PhoneField id="visa-phone" label={t.form.phone} icon={Phone} value={draft.phone} onChange={(phone) => change({ phone })} error={tried && !isValidPhone(cleanText(draft.phone)) ? t.form.phoneWrong : undefined} />
          </div>
          <RobotField value={website} onChange={setWebsite} />
          <div className="mt-6">
            <SendButton busy={false}>{text.send}</SendButton>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{text.decides}</p>
        </Step>
      </form>

      {searching ? <PlaceSheet title={text.where} options={options} quick={QUICK_VISA_PLACES} chosen={draft.place} onPick={pickPlace} onClose={() => setSearching(false)} /> : null}
    </>
  );
}

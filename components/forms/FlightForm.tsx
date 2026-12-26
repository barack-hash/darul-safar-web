"use client";

import { ArrowLeftRight, ArrowRight, ArrowUpDown, CalendarCheck, CalendarDays, Phone, UserRound, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import en from '@/context/translations/en';
import { cleanText, flightProblems, isValidPhone, type FlightDetails, type FlightProblem } from '@/lib/booking';
import { addDays, staffDay, today } from '@/lib/days';
import { AIRPORT_CODES, AIRPORTS, isAirport, QUICK_AIRPORTS, typedName } from '@/lib/places';
import { FieldError } from './FieldError';
import { DayField, focusFirstProblem, NameField, PeopleField, PhoneField, RobotField, SendButton } from './fields';
import { ask, show, useAsk } from './jump';
import { PlaceSheet } from './PlaceSheet';
import { useSending } from './requests';
import { SentPanel } from './SentPanel';

export type FlightDraft = { from: string; to: string; oneWay: boolean; depart: string; back: string; people: number; name: string; phone: string };
export const EMPTY_FLIGHT: FlightDraft = { from: 'ADD', to: '', oneWay: false, depart: '', back: '', people: 1, name: '', phone: '' };

const details = (draft: FlightDraft): FlightDetails => ({ from: draft.from, to: draft.to, depart: draft.depart, back: draft.oneWay ? null : draft.back, people: draft.people });

/** For staff: "Jeddah (JED)", or the name as typed. */
const forStaff = (place: string) => (isAirport(place) ? `${en.cities[place]} (${place})` : typedName(place));

type Props = { draft: FlightDraft; change: (part: Partial<FlightDraft>) => void; forget: () => void; clear: () => void };

export default function FlightForm({ draft, change, forget, clear }: Props) {
  const { t } = useLanguage();
  const text = t.flights;
  const form = useRef<HTMLFormElement>(null);
  const [picking, setPicking] = useState<'from' | 'to' | null>(null);
  const [tried, setTried] = useState(false);
  const [website, setWebsite] = useState('');
  const [day, setDay] = useState('');
  const { state, message, send, retry, reset } = useSending('flight', forget);

  // Known only in the browser: the page itself is made in advance.
  useEffect(() => setDay(today()), []);

  const options = useMemo(
    () => AIRPORT_CODES.map((code) => ({ value: code, name: t.cities[code], detail: t.countries[AIRPORTS[code]], also: `${en.cities[code]} ${en.countries[AIRPORTS[code]]}` })),
    [t],
  );
  const cityOf = (place: string) => (isAirport(place) ? t.cities[place] : typedName(place));

  const problems = day ? flightProblems(details(draft), day) : [];
  const wrong = (...names: FlightProblem[]) => {
    const name = tried ? names.find((one) => problems.includes(one)) : undefined;
    return name && text.errors[name];
  };
  const nameError = tried && !cleanText(draft.name) ? t.form.nameMissing : undefined;
  const phoneError = tried && !isValidPhone(cleanText(draft.phone)) ? t.form.phoneWrong : undefined;

  // The first question without an answer; after the last one, the button. After sending: what happened.
  useAsk(() => {
    if (state !== 'idle') return show(document.getElementById('flight-inquiry'));
    const open = flightProblems(details(draft), today())[0];
    const field = open ? { from: 'from', to: 'to', same: 'to', depart: 'depart', departPast: 'depart', back: 'back', backEarly: 'back', people: 'people' }[open] : !cleanText(draft.name) ? 'name' : !isValidPhone(cleanText(draft.phone)) ? 'phone' : '';
    ask(field ? document.getElementById(`flight-${field}`) : (form.current?.querySelector<HTMLElement>('[type=submit]') ?? null));
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = cleanText(draft.name);
    const phone = cleanText(draft.phone);
    const flight = details(draft);
    if (flightProblems(flight, today()).length || !name || !isValidPhone(phone)) {
      setTried(true);
      focusFirstProblem(form.current);
      return;
    }
    setTried(false);
    send(
      { name, phone, service: 'Flight', flight, website },
      [
        t.say.flight,
        `From: ${forStaff(flight.from)}`,
        `To: ${forStaff(flight.to)}`,
        `Leaving: ${staffDay(flight.depart)}`,
        flight.back ? `Coming back: ${staffDay(flight.back)}` : 'One way',
        `Travelers: ${flight.people}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
      ].join('\n'),
    );
  };

  const startAgain = () => {
    if (state === 'saved') clear();
    reset();
  };
  if (state !== 'idle') return <SentPanel state={state} message={message} onRetry={retry} onChange={startAgain} />;

  const pick = (which: 'from' | 'to', value: string) => {
    const other = which === 'from' ? 'to' : 'from';
    // Choosing the city that already stands on the other side swaps the two.
    change(draft[other] === value ? { [which]: value, [other]: draft[which] } : { [which]: value });
    setPicking(null);
    window.requestAnimationFrame(() => document.getElementById(`flight-${which}`)?.focus({ preventScroll: true }));
  };

  const place = (which: 'from' | 'to') => {
    const city = cityOf(draft[which]);
    const error = which === 'from' ? wrong('from') : wrong('to', 'same');
    return (
      <button
        type="button"
        id={`flight-${which}`}
        onClick={() => setPicking(which)}
        aria-haspopup="dialog"
        data-invalid={!!error}
        aria-describedby={error ? `flight-${which}-error` : undefined}
        className="block min-h-[4.5rem] w-full rounded-2xl py-2.5 pe-16 ps-12 text-start transition-colors hover:bg-sunk data-[invalid=true]:bg-red-soft"
      >
        <span className="block text-[15px] font-medium text-ink-2">{text[which]}</span>
        <span className="flex items-baseline gap-2.5">
          <span className={`line-clamp-2 min-w-0 text-lg leading-snug [overflow-wrap:anywhere] ${city ? 'font-bold' : 'text-muted'}`}>{city ?? text.choose}</span>
          {isAirport(draft[which]) ? <span className="code text-green-deep">{draft[which]}</span> : null}
        </span>
      </button>
    );
  };

  return (
    <>
    <form ref={form} onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div data-question>
        <div className="relative rounded-2xl border-[1.5px] border-field">
          {/* The route: a dot, a dotted line, a ring */}
          <span aria-hidden className="absolute start-[1.1875rem] top-9 h-3 w-3 -translate-y-1/2 rounded-full bg-green" />
          <span aria-hidden className="absolute bottom-11 start-[1.5rem] top-11 border-s-2 border-dotted border-green" />
          <span aria-hidden className="absolute bottom-9 start-[1.125rem] h-3.5 w-3.5 translate-y-1/2 rounded-full border-[3px] border-green bg-white" />
          {place('from')}
          <hr className="me-16 ms-12 border-line" />
          {place('to')}
          <button
            type="button"
            onClick={() => change({ from: draft.to || '', to: draft.from })}
            aria-label={text.swap}
            className="absolute end-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-line-strong bg-white text-green transition-colors hover:border-green"
          >
            <ArrowUpDown className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <FieldError id="flight-from-error">{wrong('from')}</FieldError>
        <FieldError id="flight-to-error">{wrong('to', 'same')}</FieldError>

        <ul className="mt-3 flex flex-wrap gap-2" aria-label={t.form.quick}>
          {QUICK_AIRPORTS.map((code) => (
            <li key={code}>
              <button
                type="button"
                aria-pressed={draft.to === code}
                onClick={() => pick('to', code)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-4 font-semibold transition-colors ${draft.to === code ? 'border-green bg-green-soft text-green-deep' : 'border-line-strong bg-white hover:border-green'}`}
              >
                {t.cities[code]}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <fieldset className="grid grid-cols-2 gap-1 rounded-2xl bg-sunk p-1 ring-1 ring-line">
        <legend className="sr-only">{`${text.return} / ${text.oneWay}`}</legend>
        {([false, true] as const).map((oneWay) => {
          const Icon = oneWay ? ArrowRight : ArrowLeftRight;
          return (
            <label
              key={String(oneWay)}
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-2 py-1.5 text-center font-semibold leading-tight transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-green ${draft.oneWay === oneWay ? 'bg-white text-green-deep shadow-card' : 'text-ink-2'}`}
            >
              <input type="radio" name="kind" className="sr-only" checked={draft.oneWay === oneWay} onChange={() => change({ oneWay })} />
              <Icon className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden />
              {oneWay ? text.oneWay : text.return}
            </label>
          );
        })}
      </fieldset>

      <div data-question className="grid gap-5 sm:grid-cols-2">
        <DayField
          id="flight-depart"
          label={text.leave}
          icon={CalendarDays}
          value={draft.depart}
          min={day}
          max={day ? addDays(day, 730) : undefined}
          onChange={(depart) => change(draft.back && depart > draft.back ? { depart, back: '' } : { depart })}
          error={wrong('depart', 'departPast')}
        />
        {draft.oneWay ? null : (
          <DayField id="flight-back" label={text.back} icon={CalendarCheck} value={draft.back} min={draft.depart || day} onChange={(back) => change({ back })} error={wrong('back', 'backEarly')} />
        )}
        <PeopleField id="flight-people" label={text.people} icon={UsersRound} value={draft.people} onChange={(people) => change({ people })} error={wrong('people')} />
      </div>

      <div data-question className="-scroll-mt-4 border-t border-line pt-6">
        <h3 className="h-card">{text.you}</h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <NameField id="flight-name" label={t.form.name} icon={UserRound} value={draft.name} onChange={(name) => change({ name })} error={nameError} />
          <PhoneField id="flight-phone" label={t.form.phone} icon={Phone} value={draft.phone} onChange={(phone) => change({ phone })} error={phoneError} />
        </div>
      </div>

      <RobotField value={website} onChange={setWebsite} />
      <SendButton busy={false}>{text.send}</SendButton>
    </form>

      {/* Outside the form: the window has a small form of its own. */}
      {picking ? (
        <PlaceSheet
          title={picking === 'from' ? text.fromTitle : text.toTitle}
          options={options}
          quick={picking === 'from' ? ['ADD', 'DIR'] : [...QUICK_AIRPORTS, 'MED', 'RUH']}
          chosen={draft[picking]}
          showCode
          onPick={(value) => pick(picking, value)}
          onClose={() => {
            const which = picking;
            setPicking(null);
            window.requestAnimationFrame(() => document.getElementById(`flight-${which}`)?.focus({ preventScroll: true }));
          }}
        />
      ) : null}
    </>
  );
}

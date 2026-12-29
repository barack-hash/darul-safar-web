"use client";

import { CircleAlert, Loader2, Phone, Plane, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { tell } from '@/components/tools/told';
import { FieldError } from '@/components/forms/FieldError';
import { useLanguage } from '@/context/LanguageContext';
import { showDay } from '@/lib/days';
import { isAirport } from '@/lib/places';
import { telHref } from '@/lib/site';

type Leg = { iata: string | null; scheduled: string | null; estimated: string | null; terminal: string | null; gate: string | null };
type Flight = { flight_status: string | null; departure: Leg; arrival: Leg };
type Problem = 'missing' | 'notFound' | 'tooMany' | 'problem';

/**
 * The service sends airport time such as 2027-02-02T10:30:00+00:00. We read the hours as they are written and do not
 * move them to the clock of this phone: at an airport, only airport time is useful.
 */
const hours = (time: string | null) => /T(\d\d:\d\d)/.exec(time ?? '')?.[1] ?? null;
const minute = (time: string) => time.slice(0, 16);
const day = (time: string) => time.slice(0, 10);

/** Does the new time differ from the planned one, later or earlier? */
const moved = ({ scheduled, estimated }: Leg) => !!hours(scheduled) && !!hours(estimated) && minute(scheduled!) !== minute(estimated!);

export default function FlightTool() {
  const { lang, t } = useLanguage();
  const text = t.tools.flight;
  const input = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  /** The number itself is the problem: the message stands at the box, as in the forms. */
  const wrong = problem === 'missing' || problem === 'notFound';
  const [found, setFound] = useState<{ number: string; flight: Flight } | null>(null);

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const wanted = number.replace(/[\s-]+/g, '').toUpperCase();
    setFound(null);
    if (!wanted) {
      setProblem('missing');
      input.current?.focus();
      return;
    }
    setProblem(null);
    setBusy(true);
    try {
      const response = await fetch(`/api/track-flight?flight=${encodeURIComponent(wanted)}`);
      if (response.ok) {
        const flight = (await response.json())?.data?.[0] as Flight | undefined;
        if (flight) setFound({ number: wanted, flight });
        else setProblem('notFound');
      } else setProblem(response.status === 429 ? 'tooMany' : response.status === 400 ? 'notFound' : 'problem');
    } catch {
      setProblem('problem');
    } finally {
      setBusy(false);
    }
  };

  const sent = (found?.flight.flight_status ?? '').toLowerCase();
  const start = found?.flight.departure;
  // The service keeps saying "scheduled" for a flight that will leave later.
  const status = sent === 'scheduled' && start && moved(start) && minute(start.estimated!) > minute(start.scheduled!) ? 'delayed' : sent;
  const cancelled = sent === 'cancelled';
  const anyMoved = !!found && !cancelled && (moved(found.flight.departure) || moved(found.flight.arrival));
  const statusText = status in text.status ? text.status[status as keyof typeof text.status] : text.unknown;
  const calm = status === 'scheduled' || status === 'active' || status === 'landed';

  // The board beside the tool turns its flaps to what is typed, and shows the two airports and the hour the flight leaves.
  const leaves = start ? hours(!cancelled && moved(start) ? start.estimated : (start.scheduled ?? start.estimated)) : null;
  const ends = found?.flight.arrival.iata;
  useEffect(() => tell('flight', { number: number.trim(), busy, from: start?.iata ?? '', to: ends ?? '', time: leaves ?? '' }), [number, busy, start?.iata, ends, leaves]);
  useEffect(() => () => tell('flight', { number: '', busy: false, from: '', to: '', time: '' }), []);

  /** `over`: the plane has left, or has landed. Then the newest time stands there without "now expected". */
  const leg = (title: string, one: Leg, over: boolean) => {
    const { iata, scheduled, estimated, terminal, gate } = one;
    const code = (iata ?? '').toUpperCase();
    const other = !cancelled && moved(one);
    const time = other ? estimated : (scheduled ?? estimated);
    return (
      <div className="row-span-5 grid min-w-0 grid-rows-subgrid">
        <h3 className="text-ink-2">{title}</h3>
        <p className="code mt-1 text-number-code">{code || '–'}</p>
        <p className="mt-1.5">{isAirport(code) ? t.cities[code] : '\u00a0'}</p>
        <div className="mt-3">
          {anyMoved ? <p className="text-small font-bold text-ink">{other && !over ? text.expected : '\u00a0'}</p> : null}
          <p dir="ltr" className="text-number-hour font-bold rtl:text-right">
            {hours(time) ?? '–'}
          </p>
          {other && day(estimated!) !== day(scheduled!) ? <p>{showDay(day(estimated!), lang)}</p> : null}
          {other ? (
            <p className="mt-1 text-small text-ink-2">
              {text.planned}{' '}
              <span dir="ltr" className="whitespace-nowrap">
                {hours(scheduled)}
              </span>
            </p>
          ) : null}
        </div>
        <dl className="mt-3 grid content-start gap-1.5 text-ink-2">
          {[
            [text.terminal, terminal],
            [text.gate, gate],
          ].map(([name, value]) => (
            <div key={name} className="flex flex-wrap gap-x-2">
              <dt>{name}:</dt>
              <dd className="font-semibold text-ink">{value || text.unknown}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  };

  return (
    <div className="max-w-3xl">
      <form onSubmit={search} noValidate className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="flight-number" className="label">
            {text.number}
          </label>
          <input
            ref={input}
            id="flight-number"
            type="text"
            dir="ltr"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            maxLength={10}
            placeholder="ET 500"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            aria-invalid={wrong}
            aria-describedby={wrong ? 'flight-number-error' : undefined}
            className="field code !text-title uppercase placeholder:font-text placeholder:font-normal placeholder:text-muted rtl:text-right"
          />
        </div>
        <div role="alert" className="-mt-3 empty:hidden sm:order-last sm:col-span-2">
          {wrong ? <FieldError id="flight-number-error">{text[problem]}</FieldError> : null}
        </div>
        <button type="submit" className="btn btn-green" disabled={busy}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
          {text.search}
        </button>
      </form>

      <div id="flight-answer" role="status" className="mt-6">
        {busy ? <p className="text-ink-2">{text.loading}</p> : null}
        {problem && !wrong ? (
          <p className="flex items-start gap-2 text-lead font-bold">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-hidden />
            {text[problem]}
          </p>
        ) : null}
        {problem === 'problem' ? (
          <a href={telHref} className="btn btn-line mt-4">
            <Phone className="h-5 w-5 text-green" aria-hidden />
            {t.contact.call}
          </a>
        ) : null}
        {found ? (
          <div className="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p dir="ltr" className="code text-title">
                {found.number}
              </p>
              <p className={`flex items-center gap-2 rounded-full border-[1.5px] px-4 py-1.5 font-semibold ${calm ? 'border-transparent bg-green-soft text-green-deep' : 'border-night bg-white text-night'}`}>
                {calm ? null : <CircleAlert className="h-5 w-5 shrink-0" aria-hidden />}
                {statusText}
              </p>
            </div>
            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] gap-x-4 sm:gap-x-8">
              {leg(text.departs, found.flight.departure, sent === 'active' || sent === 'landed')}
              <div aria-hidden className="row-span-5 pt-9 text-green">
                <Plane className="h-7 w-7 rotate-45 rtl:-rotate-135" />
              </div>
              {leg(text.arrives, found.flight.arrival, sent === 'landed')}
            </div>
            <p className="mt-6 border-t border-line pt-4 text-ink-2">{text.check}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

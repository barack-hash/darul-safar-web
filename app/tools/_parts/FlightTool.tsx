"use client";

import { Loader2, Phone, Plane, Search } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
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

export default function FlightTool() {
  const { t } = useLanguage();
  const text = t.tools.flight;
  const input = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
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

  const status = (found?.flight.flight_status ?? '').toLowerCase();
  const statusText = status in text.status ? text.status[status as keyof typeof text.status] : text.unknown;
  const calm = status === 'scheduled' || status === 'active' || status === 'landed';

  const leg = (title: string, { iata, scheduled, estimated, terminal, gate }: Leg) => {
    const code = (iata ?? '').toUpperCase();
    return (
      <div className="row-span-5 grid min-w-0 grid-rows-subgrid">
        <h3 className="text-ink-2">{title}</h3>
        <p className="code mt-1 text-4xl leading-none lg:text-5xl">{code || '–'}</p>
        <p className="mt-1.5">{isAirport(code) ? t.cities[code] : '\u00a0'}</p>
        <p dir="ltr" className="mt-3 text-2xl font-bold rtl:text-right">
          {hours(scheduled ?? estimated) ?? '–'}
        </p>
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
            aria-invalid={problem === 'missing'}
            aria-describedby="flight-answer"
            className="field code !text-2xl uppercase placeholder:font-normal placeholder:text-muted rtl:text-right"
          />
        </div>
        <button type="submit" className="btn btn-green" disabled={busy}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
          {text.search}
        </button>
      </form>

      <div id="flight-answer" role="status" className="mt-6">
        {busy ? <p className="text-ink-2">{text.loading}</p> : null}
        {problem ? <p className="text-lg font-semibold">{text[problem]}</p> : null}
        {problem === 'problem' ? (
          <a href={telHref} className="btn btn-line mt-4">
            <Phone className="h-5 w-5 text-green" aria-hidden />
            {t.contact.call}
          </a>
        ) : null}
        {found ? (
          <div className="rounded-3xl p-5 ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p dir="ltr" className="code text-xl">
                {found.number}
              </p>
              <p className={`rounded-full px-4 py-1.5 font-semibold ${calm ? 'bg-green-soft text-green-deep' : 'bg-gold-soft text-gold-ink'}`}>{statusText}</p>
            </div>
            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] gap-x-4 sm:gap-x-8">
              {leg(text.departs, found.flight.departure)}
              <div aria-hidden className="row-span-5 pt-9 text-green">
                <Plane className="h-7 w-7 rotate-45 rtl:-rotate-135" />
              </div>
              {leg(text.arrives, found.flight.arrival)}
            </div>
            <p className="mt-6 border-t border-line pt-4 text-ink-2">{text.check}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

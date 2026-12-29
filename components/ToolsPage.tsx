"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import BudgetTool from '@/app/tools/_parts/BudgetTool';
import ClockTool from '@/app/tools/_parts/ClockTool';
import FlightTool from '@/app/tools/_parts/FlightTool';
import MoneyTool from '@/app/tools/_parts/MoneyTool';
import TripTool from '@/app/tools/_parts/TripTool';
import { money, useRates } from '@/app/tools/_parts/rates';
import css from '@/components/tools/areas.module.css';
import Blocks from '@/components/tools/Blocks';
import Board from '@/components/tools/Board';
import Calendar from '@/components/tools/Calendar';
import Coins from '@/components/tools/Coins';
import Globe from '@/components/tools/Globe';
import { tell, useTold } from '@/components/tools/told';
import PageHero from '@/components/ui/PageHero';
import { useLanguage } from '@/context/LanguageContext';

const TOOLS = { money: MoneyTool, flight: FlightTool, clock: ClockTool, trip: TripTool, budget: BudgetTool } satisfies Record<string, ComponentType>;
type ToolName = keyof typeof TOOLS;
const NAMES = Object.keys(TOOLS) as ToolName[];
type Look = 'closed' | 'open' | 'slim';
type Place = { area: DOMRect; stage: DOMRect };

/** The object of a tool. It shows what the tool tells it (tools/told.ts); the small ones in the row stand still. */
function Thing({ name, look }: { name: ToolName; look: Look }) {
  const { lang } = useLanguage();
  const { t } = useLanguage();
  const coins = useTold('money'), clock = useTold('clock'), budget = useTold('budget'), flight = useTold('flight'), trip = useTold('trip');
  // the budget somebody saved is shown before the tool is opened
  useEffect(() => {
    if (name !== 'budget') return;
    try {
      const kept = JSON.parse(localStorage.getItem('darulsafar-budget') ?? 'null');
      if (kept && typeof kept === 'object') tell('budget', { parts: ['flights', 'hotel', 'food', 'visas'].map((id) => Number(kept[id]) || 0) });
    } catch {
      // nothing kept, or storage is blocked
    }
  }, [name]);
  if (name === 'money') return <Coins {...coins} />;
  // nothing typed: the example that stands in the field
  if (name === 'flight') return <Board top={flight.number || 'ET 500'} from={flight.from} to={flight.to} time={flight.time} busy={flight.busy} />;
  if (name === 'clock') return <Globe city={look === 'open' ? clock.city : null} live={look !== 'slim'} onPick={(city) => tell('clock', { city })} />;
  if (name === 'trip') {
    const day = look === 'open' && trip ? trip.days[trip.at] : null;
    return <Calendar lang={lang} trip={day ? { n: trip!.at + 1, word: t.tools.trip.day, what: day.what, where: day.where } : null} />;
  }
  return <Blocks parts={budget.parts} />;
}

/** Something true that stands on the closed area: today's rate. The line keeps its place while the rate is on the way. */
function RateFact() {
  const birr = useRates().convert(1, 'USD', 'ETB');
  return <span className={css.fact}>{birr !== null ? <span dir="ltr" className="whitespace-nowrap">1 USD = {money(birr)} ETB</span> : null}</span>;
}

/** And the time in Addis Ababa now. */
function AddisFact() {
  const { t } = useLanguage();
  const [now, setNow] = useState<Date | null>(() => (typeof window === 'undefined' ? null : new Date()));
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className={css.fact} suppressHydrationWarning>
      {now ? (
        <>
          {t.tools.clock.addis} <span dir="ltr" className="whitespace-nowrap">{new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Addis_Ababa' }).format(now)}</span>
        </>
      ) : null}
    </span>
  );
}

/** Which tool is open stands in the address (?tool=money), so a link opens it and Back closes it. */
function Tools({ open }: { open: ToolName | null }) {
  const { t } = useLanguage();
  const title = useRef<HTMLHeadingElement>(null);
  const pressed = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  /** Where every area and every object stood before the page changed. */
  const before = useRef<{ places: Map<string, Place>; y: number } | null>(null);

  // Somebody who comes with a link to one tool lands on it, not on the picture above it.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tool')) top.current?.scrollIntoView();
  }, []);

  const measure = () => {
    const places = new Map<string, Place>();
    grid.current?.querySelectorAll<HTMLElement>('[data-tool]').forEach((area) => places.set(area.dataset.tool!, { area: area.getBoundingClientRect(), stage: area.querySelector('[data-stage]')!.getBoundingClientRect() }));
    before.current = { places, y: window.scrollY };
  };
  // The Back button changes the page too: look where everything stands before it does.
  useEffect(() => {
    addEventListener('popstate', measure);
    return () => removeEventListener('popstate', measure);
  }, []);

  // The pressed area grows in its place and the others move to their row, in one calm movement. With less motion wanted, the new page simply stands there.
  useLayoutEffect(() => {
    if (pressed.current) {
      pressed.current = false;
      title.current?.focus({ preventScroll: true });
      // On a phone the row of small ones goes to the top of the screen, so the object and the first field are on the first screen.
      if (window.innerWidth < 768) top.current?.scrollIntoView({ behavior: 'instant' });
      else title.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    const was = before.current;
    before.current = null;
    if (!was || !grid.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const moved = window.scrollY - was.y, timing = { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.15, 1)' };
    grid.current.querySelectorAll<HTMLElement>('[data-tool]').forEach((area) => {
      const old = was.places.get(area.dataset.tool!), now = area.getBoundingClientRect(), stage = area.querySelector<HTMLElement>('[data-stage]')!, at = stage.getBoundingClientRect();
      if (!old || !now.width || !at.width) return;
      area.querySelector('[data-plate]')!.animate([{ inset: `${old.area.top - moved - now.top}px ${now.right - old.area.right}px ${now.bottom - old.area.bottom + moved}px ${old.area.left - now.left}px` }, { inset: '0px' }], timing);
      // The object moves and grows with its area. One that becomes very small or very large would fly across the page: it comes in softly at its new place instead.
      const grow = old.stage.width / at.width;
      if (grow > 0.5 && grow < 2) stage.animate([{ transformOrigin: '0 0', transform: `translate(${old.stage.left - at.left}px, ${old.stage.top - moved - at.top}px) scale(${grow})` }, { transformOrigin: '0 0', transform: 'none' }], timing);
      else stage.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 520 });
      area.querySelector('[data-body]')!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 520 });
    });
  }, [open]);

  const choose = (name: ToolName) => {
    pressed.current = true;
    measure();
    window.history.pushState(null, '', `/tools?tool=${name}`);
  };

  return (
    <div ref={top} className="wrap relative scroll-mt-16 pb-20 pt-4 md:pt-8 lg:scroll-mt-20 lg:pb-28 lg:pt-14">
      <h2 className="sr-only">{t.tools.choose}</h2>
      <ul ref={grid} className={css.grid} data-open={open ? '' : undefined}>
        {NAMES.map((name) => {
          const Tool = TOOLS[name], text = t.tools[name], look: Look = open === name ? 'open' : open ? 'slim' : 'closed';
          return (
            <li key={name} data-tool={name} data-state={look} className={css.area}>
              <span data-plate className={css.plate} />
              <div data-stage aria-hidden className={css.stage}>
                <Thing name={name} look={look} />
              </div>
              {look === 'open' ? (
                <section data-body aria-labelledby="tool-title" className={css.body}>
                  <h2 id="tool-title" ref={title} tabIndex={-1} className="h-section scroll-mt-28 outline-none">
                    {text.title}
                  </h2>
                  {name === 'flight' ? <p className="mt-2 max-w-read text-lead text-ink-2">{t.tools.flight.sub}</p> : null}
                  <div className="mt-6 lg:mt-8">
                    <Tool />
                  </div>
                </section>
              ) : (
                <button data-body type="button" aria-label={look === 'slim' ? `${text.short}: ${text.title}` : undefined} onClick={() => choose(name)} className={css.cover}>
                  {look !== 'closed' ? null : name === 'money' ? <RateFact /> : name === 'clock' ? <AddisFact /> : <span />}
                  <span className={css.name}>{look === 'slim' ? text.short : text.title}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ToolsFromAddress() {
  const wanted = useSearchParams().get('tool');
  return <Tools open={NAMES.includes(wanted as ToolName) ? (wanted as ToolName) : null} />;
}

export default function ToolsPage() {
  const { t } = useLanguage();
  return (
    <>
      {/* On a computer the top is lower than on Air tickets and Visas, and the picture ends sooner: the first two tools stand on the first screen. */}
      <PageHero light picture="tools-day" alt="" title={t.tools.title} subtitle={t.tools.sub} low className="pt-6 md:pt-0 lg:min-h-[23.75rem]! lg:pb-10 lg:[&>[data-scene]]:max-h-[31rem]!">
        <></>
      </PageHero>
      <Suspense fallback={<Tools open={null} />}>
        <ToolsFromAddress />
      </Suspense>
    </>
  );
}

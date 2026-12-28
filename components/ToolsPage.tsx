"use client";

import { ArrowLeftRight, CalendarDays, Clock3, Plane, Wallet, type LucideIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, type ComponentType } from 'react';
import BudgetTool from '@/app/tools/_parts/BudgetTool';
import ClockTool from '@/app/tools/_parts/ClockTool';
import FlightTool from '@/app/tools/_parts/FlightTool';
import MoneyTool from '@/app/tools/_parts/MoneyTool';
import TripTool from '@/app/tools/_parts/TripTool';
import PageHero from '@/components/ui/PageHero';
import { useLanguage } from '@/context/LanguageContext';

const TOOLS = {
  money: { icon: ArrowLeftRight, Tool: MoneyTool },
  flight: { icon: Plane, Tool: FlightTool },
  clock: { icon: Clock3, Tool: ClockTool },
  trip: { icon: CalendarDays, Tool: TripTool },
  budget: { icon: Wallet, Tool: BudgetTool },
} satisfies Record<string, { icon: LucideIcon; Tool: ComponentType }>;
type ToolName = keyof typeof TOOLS;
const NAMES = Object.keys(TOOLS) as ToolName[];

/** Which tool is open stands in the address (?tool=money), so a link opens it and Back closes it. */
function Tools({ open }: { open: ToolName | null }) {
  const { t } = useLanguage();
  const title = useRef<HTMLHeadingElement>(null);
  const pressed = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  // Somebody who comes with a link to one tool lands on it, not on the picture above it.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tool')) top.current?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  const choose = (name: ToolName) => {
    pressed.current = true;
    window.history.pushState(null, '', `/tools?tool=${name}`);
  };

  return (
    <div ref={top} className="wrap scroll-mt-16 pb-20 pt-8 lg:scroll-mt-20 lg:pb-28 lg:pt-14">
      <h2 className="sr-only">{t.tools.choose}</h2>
      <ul className={open ? 'grid grid-cols-5 gap-1 max-[359px]:-mx-3 max-[359px]:gap-0.5 min-[400px]:gap-1.5 sm:gap-3' : 'grid grid-cols-2 gap-3 md:grid-cols-6 md:gap-5'}>
        {NAMES.map((name, i) => {
          const { icon: Icon } = TOOLS[name];
          const text = t.tools[name];
          const on = open === name;
          return (
            <li key={name} className={open ? 'min-w-0' : i < 2 ? 'md:col-span-3' : i === 4 ? 'col-span-2' : 'md:col-span-2'}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={open ? `${text.short}: ${text.title}` : undefined}
                onClick={() => choose(name)}
                className={
                  open
                    ? `flex min-h-18 w-full flex-col items-center justify-center gap-1 rounded-2xl px-0 py-2 text-small font-semibold transition-colors sm:min-h-14 sm:flex-row sm:gap-2.5 sm:text-body ${on ? 'bg-green text-white' : 'text-ink-2 ring-1 ring-line hover:ring-green'}`
                    : `flex h-full min-h-36 w-full flex-col justify-between gap-5 rounded-3xl p-5 text-start max-[359px]:px-4 text-lead font-bold transition-colors md:p-7 ${i < 2 ? 'bg-green-soft hover:bg-[#d3ebdf] md:min-h-48 md:text-title' : 'ring-1 ring-line hover:ring-2 hover:ring-green'}`
                }
              >
                <Icon className={open ? 'h-6 w-6 shrink-0' : 'h-10 w-10 text-green'} strokeWidth={open ? 2 : 1.5} aria-hidden />
                <span className="max-w-full">{open ? text.short : text.title}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {open ? (
        <section aria-labelledby="tool-title" className="mt-10 lg:mt-14">
          <h2 id="tool-title" ref={title} tabIndex={-1} className="h-section scroll-mt-28 outline-none">
            {t.tools[open].title}
          </h2>
          {open === 'flight' ? <p className="mt-2 max-w-read text-lead text-ink-2">{t.tools.flight.sub}</p> : null}
          <div className="mt-6 lg:mt-8">{NAMES.map((name) => (name === open ? <OpenTool key={name} name={name} /> : null))}</div>
        </section>
      ) : null}
    </div>
  );
}

function OpenTool({ name }: { name: ToolName }) {
  const { Tool } = TOOLS[name];
  return <Tool />;
}

function ToolsFromAddress() {
  const wanted = useSearchParams().get('tool');
  return <Tools open={NAMES.includes(wanted as ToolName) ? (wanted as ToolName) : null} />;
}

export default function ToolsPage() {
  const { t } = useLanguage();
  return (
    <>
      <PageHero picture="tools-hero" alt="" title={t.tools.title} subtitle={t.tools.sub}>
        <></>
      </PageHero>
      <Suspense fallback={<Tools open={null} />}>
        <ToolsFromAddress />
      </Suspense>
    </>
  );
}

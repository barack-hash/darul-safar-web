"use client";

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

// None of the three changes its clocks in summer, so the difference is always the same.
const CITIES = [
  { id: 'addis', zone: 'Africa/Addis_Ababa', ahead: 0 },
  { id: 'riyadh', zone: 'Asia/Riyadh', ahead: 0 },
  { id: 'dubai', zone: 'Asia/Dubai', ahead: 1 },
] as const;

export default function ClockTool() {
  const { lang, t } = useLanguage();
  const text = t.tools.clock;
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    // Hours and minutes only, so every 15 seconds is enough.
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const show = (zone: string, how: Intl.DateTimeFormatOptions, locale = lang === 'en' ? 'en-GB' : lang) =>
    now ? new Intl.DateTimeFormat(`${locale}-u-ca-gregory-nu-latn`, { ...how, timeZone: zone }).format(now) : '';

  return (
    <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
      {CITIES.map(({ id, zone, ahead }) => {
        const hour = Number(show(zone, { hour: '2-digit', hourCycle: 'h23' }, 'en-GB'));
        const light = hour >= 6 && hour < 18;
        const Icon = light ? Sun : Moon;
        return (
          <li key={id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 bg-white p-6 md:block md:p-8">
            <h3 className="flex items-center gap-2.5 text-lg font-semibold">
              <Icon className={`h-6 w-6 shrink-0 ${light ? 'text-gold-ink' : 'text-green'}`} aria-hidden />
              {text[id]}
            </h3>
            <p dir="ltr" className="row-span-2 font-bold tracking-tight text-[clamp(1.75rem,8vw,3.25rem)] leading-tight text-ink md:mt-4 rtl:text-right">
              {show(zone, { hour: 'numeric', minute: '2-digit', hour12: true }, 'en-US') || '–'}
            </p>
            <p className="mt-1 text-ink-2">
              {show(zone, { weekday: 'long', day: 'numeric', month: 'short' })}
              <span className="block">{id === 'addis' ? '' : ahead ? text.ahead.replace('{n}', String(ahead)) : text.same}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

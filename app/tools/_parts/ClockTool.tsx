"use client";

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { tell, useTold } from '@/components/tools/told';
import { useLanguage } from '@/context/LanguageContext';
import { dayIn } from '@/lib/days';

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
  // Pressing a city turns the globe beside the tool to it; pressing it again lets the globe turn back.
  const { city } = useTold('clock');
  useEffect(() => () => tell('clock', { city: null }), []);
  useEffect(() => {
    setNow(new Date());
    // Hours and minutes only, so every 15 seconds is enough.
    const timer = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const show = (zone: string, how: Intl.DateTimeFormatOptions) => (now ? new Intl.DateTimeFormat('en-US', { ...how, timeZone: zone }).format(now) : '');

  return (
    <ul className="grid max-w-xl gap-px overflow-hidden rounded-3xl border border-field bg-line">
      {CITIES.map(({ id, zone, ahead }) => {
        const hour = Number(show(zone, { hour: '2-digit', hourCycle: 'h23' }));
        const light = hour >= 6 && hour < 18;
        const Icon = light ? Sun : Moon;
        return (
          <li key={id} className={`relative grid grid-cols-[1fr_auto] items-center gap-x-4 p-5 transition-colors sm:p-6 ${city === id ? 'bg-green-soft' : 'bg-white hover:bg-green-soft'}`}>
            <h3 className="text-lead font-bold">
             <button type="button" aria-pressed={city === id} onClick={() => tell('clock', { city: city === id ? null : id })} className="flex items-center gap-2.5 text-start after:absolute after:inset-0">
              <Icon className={`h-6 w-6 shrink-0 ${light ? 'text-green' : 'text-night'}`} aria-hidden />
              {text[id]}
             </button>
            </h3>
            <p dir="ltr" className="row-span-2 text-number-clock font-bold text-ink rtl:text-right">
              {show(zone, { hour: 'numeric', minute: '2-digit', hour12: true }) || '–'}
            </p>
            <p className="mt-1 text-ink-2">
              {now ? dayIn(zone, now, lang) : ''}
              <span className="block">{id === 'addis' ? '' : ahead ? text.ahead.replace('{n}', String(ahead)) : text.same}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

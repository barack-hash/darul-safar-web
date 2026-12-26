"use client";

import { Clock } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { officeHours } from '@/lib/hours';

/** When the office is open: the week as seven circles to see, and the same in words to read. */
export default function OfficeHours() {
  const { lang } = useLanguage();
  const hours = officeHours(lang);
  return (
    <div className="mt-5 border-t border-line pt-5" data-office-hours>
      <div className="flex gap-1.5" aria-hidden>
        {hours.week.map((day, index) => (
          <span
            key={index}
            className={`grid aspect-square max-w-9 flex-1 place-items-center rounded-full text-[15px] font-bold ${day.open ? 'bg-green text-white' : 'border border-dashed border-ink-2/50 text-ink-2 line-through'}`}
          >
            {day.letter}
          </span>
        ))}
      </div>
      <p className="mt-3 flex gap-2.5 leading-snug">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-green" aria-hidden />
        <span>
          <span className="block font-semibold">{hours.times}</span>
          <span className="block text-ink-2">{hours.days}</span>
          <span className="block text-ink-2">{hours.closed}</span>
        </span>
      </p>
    </div>
  );
}

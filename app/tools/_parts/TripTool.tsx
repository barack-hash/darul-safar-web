"use client";

import { Plus } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { ClearButton, useKept } from './kept';

type Day = { what: string; where: string };
const BLANK: Day = { what: '', where: '' };
const MAX_DAYS = 60;

const check = (kept: unknown): Day[] | null =>
  Array.isArray(kept) && kept.length
    ? kept.slice(0, MAX_DAYS).map((day) => ({ what: String(day?.what ?? '').slice(0, 200), where: String(day?.where ?? '').slice(0, 200) }))
    : null;

export default function TripTool() {
  const { t } = useLanguage();
  const text = t.tools.trip;
  const [days, setDays] = useKept<Day[]>('darulsafar-trip', [BLANK], check);
  const change = (i: number, part: Partial<Day>) => setDays(days.map((day, k) => (k === i ? { ...day, ...part } : day)));

  return (
    <div className="max-w-3xl">
      <ol>
        {days.map((day, i) => (
          <li key={i} className="grid gap-x-5 gap-y-2 border-b border-line py-5 first:pt-0 sm:grid-cols-[6rem_1fr_1fr] sm:items-end">
            <h3 className="text-lead font-bold sm:self-center sm:pt-7">
              {text.day} {i + 1}
            </h3>
            <div className="min-w-0">
              <label htmlFor={`trip-what-${i}`} className="label">
                {text.what}
              </label>
              <input id={`trip-what-${i}`} type="text" maxLength={200} value={day.what} onChange={(event) => change(i, { what: event.target.value })} className="field" />
            </div>
            <div className="min-w-0">
              <label htmlFor={`trip-where-${i}`} className="label">
                {text.where}
              </label>
              <input id={`trip-where-${i}`} type="text" maxLength={200} value={day.where} onChange={(event) => change(i, { where: event.target.value })} className="field" />
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" disabled={days.length >= MAX_DAYS} onClick={() => setDays([...days, BLANK])} className="btn btn-green">
          <Plus className="h-5 w-5" aria-hidden />
          {text.add}
        </button>
        <ClearButton onClear={() => setDays([BLANK])} />
      </div>
      <p className="mt-4 text-ink-2">{t.tools.kept}</p>
    </div>
  );
}

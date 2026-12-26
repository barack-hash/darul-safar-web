"use client";

import { ArrowUpDown, ChevronDown, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { showDay } from '@/lib/days';
import { cleanAmount, CURRENCIES, currencyName, money, useRates, type Currency } from './rates';

export function CurrencySelect({ id, value, onChange }: { id: string; value: Currency; onChange: (value: Currency) => void }) {
  const { lang } = useLanguage();
  return (
    <span className="relative block">
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as Currency)} className="field appearance-none !pe-11">
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code} · {currencyName(code, lang)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-5 w-5 -translate-y-1/2 text-green" aria-hidden />
    </span>
  );
}

export default function MoneyTool() {
  const { lang, t } = useLanguage();
  const text = t.tools.money;
  const { ready, failed, day, convert, load } = useRates();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState<Currency>('USD');
  const [to, setTo] = useState<Currency>('ETB');
  const answer = convert(Number(amount) || 0, from, to);

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="grid content-start gap-5">
        <div>
          <label htmlFor="money-amount" className="label">
            {text.amount}
          </label>
          <input id="money-amount" type="text" inputMode="decimal" dir="ltr" autoComplete="off" value={amount} onChange={(event) => setAmount(cleanAmount(event.target.value))} className="field !text-2xl font-bold rtl:text-right" />
        </div>
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-4">
          <div className="min-w-0">
            <label htmlFor="money-from" className="label">
              {text.from}
            </label>
            <CurrencySelect id="money-from" value={from} onChange={setFrom} />
          </div>
          <button
            type="button"
            aria-label={text.swap}
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            className="row-span-2 grid h-13 w-13 place-items-center rounded-full border-[1.5px] border-line-strong text-green transition-colors hover:border-green"
          >
            <ArrowUpDown className="h-6 w-6" aria-hidden />
          </button>
          <div className="min-w-0">
            <label htmlFor="money-to" className="label">
              {text.to}
            </label>
            <CurrencySelect id="money-to" value={to} onChange={setTo} />
          </div>
        </div>
      </div>

      <div>
        {failed ? (
          <div role="alert">
            <p className="text-lg font-semibold">{text.error}</p>
            <button type="button" onClick={() => void load()} className="btn btn-line mt-4">
              <RotateCcw className="h-5 w-5 text-green" aria-hidden />
              {text.again}
            </button>
          </div>
        ) : !ready ? (
          <p role="status" className="text-ink-2">
            {text.loading}
          </p>
        ) : (
          <>
            <p role="status">
              <span dir="ltr" className="block text-ink-2 rtl:text-right">
                {money(Number(amount) || 0)} {from} =
              </span>
              <span dir="ltr" className="mt-1 block break-words font-bold tracking-tight text-[clamp(2.25rem,11vw,4rem)] leading-tight text-green-deep rtl:text-right">
                {answer === null ? '–' : money(answer)} <span className="text-[0.5em]">{to}</span>
              </span>
            </p>
            <p className="mt-3 text-ink-2">
              {text.updated}. {day ? `${text.last.replace('{day}', showDay(day, lang))}. ` : ''}
              {text.guide}
            </p>
            <h3 className="mt-8 font-semibold">{text.common}</h3>
            <ul className="mt-2 border-t border-line">
              {(['USD', 'SAR', 'AED'] as const).map((code) => {
                const birr = convert(1, code, 'ETB');
                return (
                  <li key={code} dir="ltr" className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                    <span className="text-ink-2">1 {code}</span>
                    <span className="font-semibold">{birr === null ? '–' : `${money(birr)} ETB`}</span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

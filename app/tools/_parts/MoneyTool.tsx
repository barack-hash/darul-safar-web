"use client";

import { ArrowUpDown, ChevronDown, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { tell } from '@/components/tools/told';
import { useLanguage } from '@/context/LanguageContext';
import { showDay } from '@/lib/days';
import { cleanAmount, CURRENCIES, money, useRates, type Currency } from './rates';

export function CurrencySelect({ id, value, onChange }: { id: string; value: Currency; onChange: (value: Currency) => void }) {
  const { t } = useLanguage();
  return (
    <span className="relative block">
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as Currency)} className="field appearance-none !pe-11">
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code} · {t.tools.money.names[code]}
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
  // the coins beside the tool show the same currencies and a stack for the amount
  useEffect(() => tell('money', { from, to, amount: Number(amount) || 0 }), [from, to, amount]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-8">
      {/* First on a phone, so the number stays in sight above the keyboard while somebody types. It keeps its place while the rates load. */}
      <div className="min-h-24 sm:min-h-29 lg:col-start-2 lg:row-start-1 lg:pt-52">
        {failed ? (
          <div role="alert">
            <p className="text-lead font-bold">{text.error}</p>
            <button type="button" onClick={() => void load()} className="btn btn-line mt-3">
              <RotateCcw className="h-5 w-5 text-green" aria-hidden />
              {text.again}
            </button>
          </div>
        ) : !ready ? (
          <p role="status" className="text-ink-2">
            {text.loading}
          </p>
        ) : (
          <p role="status">
            <span dir="ltr" className="block text-ink-2 rtl:text-right">
              {money(Number(amount) || 0)} {from} =
            </span>
            <span dir="ltr" className="mt-1 block break-words text-number-money font-bold text-green-deep rtl:text-right">
              {answer === null ? '–' : money(answer)} <span className="text-[0.5em]">{to}</span>
            </span>
          </p>
        )}
      </div>

      <div className="grid content-start gap-5 lg:col-start-1 lg:row-start-1">
        <div>
          <label htmlFor="money-amount" className="label">
            {text.amount}
          </label>
          <input id="money-amount" type="text" inputMode="decimal" dir="ltr" autoComplete="off" value={amount} onChange={(event) => setAmount(cleanAmount(event.target.value))} className="field !text-title font-bold rtl:text-right" />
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

      {/* While the rates load it is there but not seen, with any day in it, so nothing below moves when they arrive. */}
      {failed ? null : (
        <p className={`text-ink-2 lg:col-start-2 lg:row-start-2 ${ready ? '' : 'invisible'}`}>
          {text.updated}. {day || !ready ? `${text.last.replace('{day}', showDay(day || '2027-02-02', lang))}. ` : ''}
          {text.guide}
        </p>
      )}
      {/* On a computer the three rates stand under the fields; in the page they come last, as before. */}
      {failed ? null : (
        <div className={`lg:col-start-1 lg:row-start-2 ${ready ? '' : 'invisible'}`}>
          <h3 className="mt-2 text-lead font-bold lg:mt-0">{text.common}</h3>
          <ul className="mt-2 border-t border-line">
            {(['USD', 'SAR', 'AED'] as const).map((code) => {
              const birr = convert(1, code, 'ETB');
              return (
                <li key={code} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                  <span dir="ltr" className="text-ink-2">
                    1 {code}
                  </span>
                  <span dir="ltr" className="font-semibold">
                    {birr === null ? '–' : `${money(birr)} ETB`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

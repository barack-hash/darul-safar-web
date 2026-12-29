"use client";

import { FileText, Hotel, Plane, Utensils } from 'lucide-react';
import { useEffect } from 'react';
import { tell } from '@/components/tools/told';
import { useLanguage } from '@/context/LanguageContext';
import { ClearButton, useKept } from './kept';
import { CurrencySelect } from './MoneyTool';
import { cleanAmount, isCurrency, money, useRates, type Currency } from './rates';

// Four parts without gold: the colours of the four glass blocks beside the tool. The light one has a darker edge.
const PARTS = [
  { id: 'flights', icon: Plane, color: 'bg-green' },
  { id: 'hotel', icon: Hotel, color: 'bg-mint ring-[1.5px] ring-inset ring-green' },
  { id: 'food', icon: Utensils, color: 'bg-night' },
  { id: 'visas', icon: FileText, color: 'bg-[#4699a7]' },
] as const;
type Budget = Record<(typeof PARTS)[number]['id'], string> & { currency: Currency };
const EMPTY: Budget = { currency: 'USD', flights: '', hotel: '', food: '', visas: '' };

const check = (kept: unknown): Budget | null => {
  if (!kept || typeof kept !== 'object') return null;
  const from = kept as Record<string, unknown>;
  const next = { ...EMPTY, currency: isCurrency(from.currency) ? from.currency : EMPTY.currency };
  for (const { id } of PARTS) next[id] = cleanAmount(String(from[id] ?? ''));
  return next;
};

export default function BudgetTool() {
  const { t } = useLanguage();
  const text = t.tools.budget;
  const { convert } = useRates();
  const [budget, setBudget] = useKept<Budget>('darulsafar-budget', EMPTY, check);
  const total = PARTS.reduce((sum, { id }) => sum + (Number(budget[id]) || 0), 0);
  // the four blocks beside the tool stand as tall as the four amounts
  const amounts = PARTS.map(({ id }) => Number(budget[id]) || 0).join();
  useEffect(() => tell('budget', { parts: total > 0 ? amounts.split(',').map(Number) : null }), [amounts, total]);
  const birr = budget.currency === 'ETB' ? null : convert(total, budget.currency, 'ETB');

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="grid grid-cols-2 content-start gap-x-4 gap-y-5">
        <div className="col-span-2">
          <label htmlFor="budget-currency" className="label">
            {text.currency}
          </label>
          <CurrencySelect id="budget-currency" value={budget.currency} onChange={(currency) => setBudget({ ...budget, currency })} />
        </div>
        {PARTS.map(({ id, icon: Icon }) => (
          <div key={id} className="min-w-0">
            <label htmlFor={`budget-${id}`} className="label">
              <span className="flex items-center gap-2">
                <Icon className="h-5 w-5 shrink-0 text-green" aria-hidden />
                {text[id]}
              </span>
            </label>
            <input id={`budget-${id}`} type="text" inputMode="decimal" dir="ltr" autoComplete="off" placeholder="0" value={budget[id]} onChange={(event) => setBudget({ ...budget, [id]: cleanAmount(event.target.value) })} className="field placeholder:text-muted rtl:text-right" />
          </div>
        ))}
      </div>

      <div className="lg:pt-52">
        <p role="status">
          <span className="block text-ink-2">{text.total}</span>
          <span dir="ltr" className="mt-1 block break-words text-number-money font-bold text-green-deep rtl:text-right">
            {money(total)} <span className="text-[0.5em]">{budget.currency}</span>
          </span>
          {birr === null ? null : (
            <span className="mt-1 block text-ink-2">
              {text.birr}: <span dir="ltr">{money(birr)} ETB</span>
            </span>
          )}
        </p>
        <ul className="mt-6 border-t border-line">
          {PARTS.map(({ id, color }) => (
            <li key={id} className="flex items-center gap-3 border-b border-line py-2.5">
              <span aria-hidden className={`h-3.5 w-3.5 shrink-0 rounded-full ${color}`} />
              <span className="min-w-0 flex-1 text-ink-2">{text[id]}</span>
              <span dir="ltr" className="font-semibold">
                {total > 0 ? Math.round(((Number(budget[id]) || 0) / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <ClearButton onClear={() => setBudget(EMPTY)} />
        </div>
        <p className="mt-2 text-ink-2">{t.tools.kept}</p>
      </div>
    </div>
  );
}

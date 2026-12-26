"use client";

import { useCallback, useEffect, useState } from 'react';

export const CURRENCIES = ['USD', 'ETB', 'SAR', 'AED', 'EUR'] as const;
export type Currency = (typeof CURRENCIES)[number];
export const isCurrency = (value: unknown): value is Currency => CURRENCIES.includes(value as Currency);

type Rates = Partial<Record<Currency, number>>;

/** The daily rates from our own server. `day` is the day they were last changed, such as 2027-02-02. */
export function useRates() {
  const [rates, setRates] = useState<Rates | null>(null);
  const [day, setDay] = useState('');
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch('/api/rates');
      if (!response.ok) throw new Error(String(response.status));
      const answer = await response.json();
      setRates(answer.rates);
      if (typeof answer.time_last_updated === 'number') setDay(new Date(answer.time_last_updated * 1000).toISOString().slice(0, 10));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => void load(), [load]);

  /** null when a rate is missing: better no number than a wrong one. */
  const convert = (amount: number, from: Currency, to: Currency): number | null => {
    const a = rates?.[from];
    const b = rates?.[to];
    return a && b ? (amount / a) * b : null;
  };
  return { ready: rates !== null, failed, day, convert, load };
}

/** 1 2 3 in every language, as on a bank paper. */
export const money = (amount: number) => amount.toLocaleString('en-US', { maximumFractionDigits: amount < 10 ? 3 : amount < 1000 ? 2 : 0 });

/** Only digits and one point. */
export const cleanAmount = (typed: string) =>
  typed
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[^\d.]/g, '')
    .replace(/(\..*)\./g, '$1')
    .slice(0, 12);

// Browsers do not know these in Afaan Oromo and would show English ones.
export const OROMO_CURRENCIES: Record<Currency, string> = { USD: 'Doolaara Ameerikaa', ETB: 'Birrii Itoophiyaa', SAR: 'Riyaala Sa’udii', AED: 'Dirhama Imireetotaa', EUR: 'Yuuroo' };

export function currencyName(code: Currency, lang: string): string {
  if (lang === 'om') return OROMO_CURRENCIES[code];
  try {
    return new Intl.DisplayNames([lang, 'en'], { type: 'currency' }).of(code) ?? code;
  } catch {
    return code;
  }
}

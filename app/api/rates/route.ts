import { NextResponse } from 'next/server';

// Exchange rates for the currency converter on /tools.
// Fetched once an hour on the server, so phones talk only to our own domain
// and get a small answer with just the currencies the page offers.

const CACHE_SECONDS = 3600;
const CURRENCIES = ['USD', 'ETB', 'SAR', 'AED', 'EUR'];

export const revalidate = 3600;

export async function GET() {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD', {
      next: { revalidate: CACHE_SECONDS }
    });
    if (!response.ok) throw new Error('upstream');
    const data = await response.json();

    const rates: Record<string, number> = {};
    for (const code of CURRENCIES) {
      if (typeof data?.rates?.[code] === 'number') rates[code] = data.rates[code];
    }

    return NextResponse.json(
      { rates, time_last_updated: data?.time_last_updated ?? null },
      { headers: { 'Cache-Control': `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400` } }
    );
  } catch {
    return NextResponse.json({ error: 'Rates are unavailable right now.' }, { status: 502 });
  }
}

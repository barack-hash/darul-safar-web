import { NextRequest, NextResponse } from 'next/server';

// Flight status lookup. The page only needs a few fields, so we send only those,
// cache each answer for a few minutes, and limit how often one visitor can ask.

const CACHE_SECONDS = 300; // the same flight is looked up upstream at most once every 5 minutes
const FLIGHT_PATTERN = /^[A-Z0-9]{2,3}[0-9]{1,4}[A-Z]?$/; // e.g. ET500, QR1428

// Best-effort limit per visitor. It is kept in memory, so it resets when the server restarts
// and is not shared between server instances; the cache above is the main protection.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
const hits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, value] of hits) {
      if (value.resetAt < now) hits.delete(key);
    }
  }
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

type UpstreamLeg = {
  iata?: string | null;
  scheduled?: string | null;
  estimated?: string | null;
  terminal?: string | null;
  gate?: string | null;
};

type UpstreamFlight = {
  flight_status?: string | null;
  departure?: UpstreamLeg | null;
  arrival?: UpstreamLeg | null;
};

const pickLeg = (leg?: UpstreamLeg | null) => ({
  iata: leg?.iata ?? null,
  scheduled: leg?.scheduled ?? null,
  estimated: leg?.estimated ?? null,
  terminal: leg?.terminal ?? null,
  gate: leg?.gate ?? null
});

async function fetchFlights(protocol: 'https' | 'http', apiKey: string, flight: string) {
  const response = await fetch(
    `${protocol}://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${flight}`,
    { next: { revalidate: CACHE_SECONDS } }
  );
  const body = await response.json().catch(() => null);
  return { ok: response.ok, body };
}

export async function GET(request: NextRequest) {
  const flight = (request.nextUrl.searchParams.get('flight') ?? '').replace(/\s+/g, '').toUpperCase();

  if (!FLIGHT_PATTERN.test(flight)) {
    return NextResponse.json({ error: 'Enter a flight number such as ET500.' }, { status: 400 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } }
    );
  }

  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
  }

  try {
    // Use the encrypted endpoint. Some aviationstack plans only allow plain http,
    // so fall back to it only when the service says https is not included.
    let result = await fetchFlights('https', apiKey, flight);
    if (result.body?.error?.code === 'https_access_restricted') {
      result = await fetchFlights('http', apiKey, flight);
    }

    if (!result.ok || !Array.isArray(result.body?.data)) {
      return NextResponse.json({ error: 'Failed to fetch flight data.' }, { status: 502 });
    }

    const data = (result.body.data as UpstreamFlight[]).slice(0, 1).map((item) => ({
      flight_status: item.flight_status ?? null,
      departure: pickLeg(item.departure),
      arrival: pickLeg(item.arrival)
    }));

    return NextResponse.json(
      { data },
      { headers: { 'Cache-Control': `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=600` } }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to fetch flight data.' }, { status: 502 });
  }
}

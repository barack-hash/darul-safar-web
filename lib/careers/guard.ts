import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';

export const reply = (body: object, status: number) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Only our own pages may send. Browsers always add this header to a POST or PUT. */
export function fromOurPages(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get('host');
}

/** The visitor's internet address, as Vercel reports it. */
export const senderOf = (request: NextRequest): string => request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';

const WINDOW_MS = 10 * 60_000;

/**
 * Best effort: a limit for each internet address, kept in the memory of one server. A new server starts at zero, so this slows a robot down but does not stop one.
 * It is wide, because in Ethiopia many phones share one address. The portal has a limit of its own, counted in its database.
 */
export function limiter(most: number): (request: NextRequest) => boolean {
  const hits = new Map<string, { count: number; until: number }>();
  return (request) => {
    const now = Date.now();
    if (hits.size > 5000) for (const [key, value] of hits) if (value.until < now) hits.delete(key);
    const ip = senderOf(request) || 'unknown';
    const entry = hits.get(ip);
    if (!entry || entry.until < now) {
      hits.set(ip, { count: 1, until: now + WINDOW_MS });
      return false;
    }
    entry.count += 1;
    return entry.count > most;
  };
}

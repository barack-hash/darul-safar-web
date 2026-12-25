import { NextRequest, NextResponse } from 'next/server';
import { isBookNowService, isValidPhone, MAX_NAME_LENGTH, SERVICE_NAMES_FOR_STAFF } from '@/lib/booking';

// Passes a Book Now request on to the staff portal, next to the WhatsApp message.
// The shared secret is only read here, on the server. Never log a name or phone number.

const PORTAL_URL = process.env.LEAD_INGRESS_URL || 'https://dar-al-safar.eiqora.com/api/leads/receive';
const PORTAL_TIMEOUT_MS = 8000;
const MAX_BODY_LENGTH = 2000;

// Best-effort limit per visitor, kept in memory (see app/api/track-flight). The portal has its own limit.
const WINDOW_MS = 10 * 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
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

const reply = (ok: boolean, status: number) =>
  NextResponse.json({ ok }, { status, headers: { 'Cache-Control': 'no-store' } });

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export async function POST(request: NextRequest) {
  // Only our own pages may send requests. Browsers always add this header to a POST.
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) {
    return reply(false, 403);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_LENGTH) return reply(false, 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reply(false, 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(false, 400);
  }

  // People cannot see this field. A robot that fills it in gets a normal answer, and nothing is saved.
  if (text(body.website)) return reply(true, 200);

  const name = text(body.name);
  const phone = text(body.phone);
  if (!name || name.length > MAX_NAME_LENGTH || !isValidPhone(phone) || !isBookNowService(body.service)) {
    return reply(false, 400);
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) return reply(false, 429);

  const secret = process.env.LEAD_INGRESS_SECRET?.trim();
  if (!secret) {
    console.error('[book] LEAD_INGRESS_SECRET is not set, request not sent to the portal');
    return reply(false, 503);
  }

  try {
    const response = await fetch(PORTAL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-lead-ingress-secret': secret },
      body: JSON.stringify({ name, phone, service: SERVICE_NAMES_FOR_STAFF[body.service] }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(PORTAL_TIMEOUT_MS)
    });
    if (!response.ok) {
      console.error(`[book] the portal answered ${response.status}`);
      return reply(false, 502);
    }
    return reply(true, 201);
  } catch (error) {
    console.error(`[book] the portal could not be reached: ${error instanceof Error ? error.name : 'unknown'}`);
    return reply(false, 502);
  }
}

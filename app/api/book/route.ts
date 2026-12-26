import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import en from '@/context/translations/en';
import {
  cleanText,
  flightLine,
  flightProblems,
  isBookNowService,
  isValidPhone,
  isVisa,
  MAX_NAME_LENGTH,
  SERVICE_NAMES_FOR_STAFF,
  visaLine,
  type BookNowService,
  type FlightDetails,
  type VisaDetails
} from '@/lib/booking';
import { addDays } from '@/lib/days';
import { isVisaPlace } from '@/lib/places';

// Passes a request (Book Now, Air tickets, Visas) on to the staff portal, next to the WhatsApp message.
// The shared secret is only read here, on the server. Never log a name or phone number.
//
// Answers: 201 = saved in the portal. 200 = nothing was saved (a robot). Anything else = not saved.
// The page says "We received your request" only after 201.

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

// The same request again within a few minutes is not saved twice. Kept in memory as a fingerprint, never as a name or number.
const SAME_REQUEST_MS = 5 * 60_000;
const recent = new Map<string, { until: number; saved: Promise<boolean> }>();

function fingerprint(name: string, phone: string, line: string): string {
  return createHash('sha256').update([name.toLowerCase(), phone.replace(/\D/g, ''), line].join('\n')).digest('base64');
}

function alreadySent(key: string): Promise<boolean> | undefined {
  const now = Date.now();
  for (const [old, value] of recent) {
    if (value.until < now) recent.delete(old);
  }
  return recent.get(key)?.saved;
}

const reply = (ok: boolean, status: number) =>
  NextResponse.json({ ok }, { status, headers: { 'Cache-Control': 'no-store' } });

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Takes control signs out of every text of the request, also inside `flight` and `visa`, before anything is checked. */
const cleanAll = (value: unknown): unknown =>
  typeof value === 'string' ? cleanText(value) : isObject(value) ? Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, cleanAll(inside)])) : value;

/** The short line for staff, or null when a detail is wrong. Built here, so a visitor cannot write into it freely. */
function staffLine(service: BookNowService, body: Record<string, unknown>): string | null {
  if (service === 'Flight' && body.flight !== undefined) {
    if (!isObject(body.flight)) return null;
    // Visitors west of Greenwich can still be in "yesterday".
    const yesterday = addDays(new Date().toISOString().slice(0, 10), -1);
    if (flightProblems(body.flight, yesterday).length) return null;
    return flightLine(body.flight as FlightDetails);
  }
  if (service === 'Visa' && body.visa !== undefined) {
    if (!isObject(body.visa) || !isVisa(body.visa)) return null;
    const visa = body.visa as VisaDetails;
    return visaLine(visa, isVisaPlace(visa.place) ? en.visaPlaces[visa.place] : '');
  }
  return SERVICE_NAMES_FOR_STAFF[service];
}

async function saveInPortal(secret: string, request: { name: string; phone: string; service: string }): Promise<boolean> {
  try {
    const response = await fetch(PORTAL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-lead-ingress-secret': secret },
      body: JSON.stringify(request),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(PORTAL_TIMEOUT_MS)
    });
    if (!response.ok) console.error(`[book] the portal answered ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error(`[book] the portal could not be reached: ${error instanceof Error ? error.name : 'unknown'}`);
    return false;
  }
}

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
    if (!isObject(parsed)) return reply(false, 400);
    body = cleanAll(parsed) as Record<string, unknown>;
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
  const service = staffLine(body.service, body);
  if (!service) return reply(false, 400);

  // A double tap, or the same form sent again: wait for the first one and give its answer.
  const key = fingerprint(name, phone, service);
  const before = alreadySent(key);
  if (before) return (await before) ? reply(true, 201) : reply(false, 502);

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) return reply(false, 429);

  const secret = process.env.LEAD_INGRESS_SECRET?.trim();
  if (!secret) {
    console.error('[book] LEAD_INGRESS_SECRET is not set, request not sent to the portal');
    return reply(false, 503);
  }

  const saved = saveInPortal(secret, { name, phone, service });
  recent.set(key, { until: Date.now() + SAME_REQUEST_MS, saved });
  if (await saved) return reply(true, 201);
  // It was not saved, so trying again must be possible.
  recent.delete(key);
  return reply(false, 502);
}

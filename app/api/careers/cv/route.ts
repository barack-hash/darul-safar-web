import type { NextRequest } from 'next/server';
import { fromOurPages, limiter, reply, senderOf } from '@/lib/careers/guard';
import { MAX_CV_BYTES } from '@/lib/careers/rules';
import { applicationStore, StoreRefused } from '@/lib/careers/store';

// Step 1 of an application: permission to send one CV straight to the storage. The file itself never comes through here.

const isTooMany = limiter(30);

export async function POST(request: NextRequest) {
  if (!fromOurPages(request)) return reply({ ok: false }, 403);
  const store = applicationStore();
  if (!store) return reply({ ok: false }, 503);
  if (isTooMany(request)) return reply({ ok: false }, 429);
  const raw = await request.text();
  const size = raw.length < 20 ? Number(raw) : NaN;
  if (!Number.isInteger(size) || size < 1) return reply({ ok: false, problems: ['cv'] }, 400);
  if (size > MAX_CV_BYTES) return reply({ ok: false, problems: ['cvBig'] }, 400);
  try {
    return reply({ ok: true, ...(await store.openUpload(senderOf(request))) }, 201);
  } catch (error) {
    if (error instanceof StoreRefused && error.problem === 'tooMany') return reply({ ok: false }, 429);
    console.error(`[careers] no permission for an upload: ${error instanceof Error ? error.name : 'unknown'}`);
    return reply({ ok: false }, 502);
  }
}

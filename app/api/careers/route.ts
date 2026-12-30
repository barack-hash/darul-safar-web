import type { NextRequest } from 'next/server';
import { kindOfFile } from '@/lib/careers/files';
import { fromOurPages, limiter, reply } from '@/lib/careers/guard';
import { checkApplication, MAX_CV_BYTES, SHORTEST_MS, type Problem } from '@/lib/careers/rules';
import { applicationStore, StoreRefused } from '@/lib/careers/store';
import { isOpenJob } from '@/lib/jobs';

// Step 2 of an application: check everything, look at the CV that was sent, and save.
//
// Answers: 201 = saved. 200 = nothing was saved (a robot). Anything else = not saved, `problems` names the wrong fields.
// The page says "received" only after 201. Never log or send back what somebody typed.

const MAX_BODY_LENGTH = 8000;
const isTooMany = limiter(30);

const isId = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
const wrong = (...problems: Problem[]) => reply({ ok: false, problems }, 400);

export async function POST(request: NextRequest) {
  if (!fromOurPages(request)) return reply({ ok: false }, 403);
  const store = applicationStore();
  if (!store) return reply({ ok: false }, 503);

  const raw = await request.text();
  if (raw.length > MAX_BODY_LENGTH) return reply({ ok: false }, 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return reply({ ok: false }, 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false }, 400);
  }

  // People cannot see the first field, and need longer than a moment. A robot gets a normal answer, and nothing is saved.
  if (body.website || typeof body.spent !== 'number' || !(body.spent >= SHORTEST_MS)) return reply({ ok: true }, 200);
  if (isTooMany(request)) return reply({ ok: false }, 429);
  if (!isId(body.id)) return reply({ ok: false }, 400);

  const { problems, application } = checkApplication(body);
  if (!problems.includes('role') && !isOpenJob(application.role)) problems.push('role');
  if (problems.length) return wrong(...problems);

  const { id, cv: ticket } = body;
  try {
    // The same application again, because the first answer got lost on the way: it is saved, so say so.
    if (await store.isSaved(id)) return reply({ ok: true }, 201);
    if (!isId(ticket)) return wrong('cv');
    const bytes = await store.readUpload(ticket);
    if (!bytes) return (await store.isSaved(id)) ? reply({ ok: true }, 201) : wrong('cvLost');
    const kind = bytes.length > MAX_CV_BYTES ? null : kindOfFile(bytes);
    if (!kind) {
      await store.dropUpload(ticket);
      return wrong(bytes.length > MAX_CV_BYTES ? 'cvBig' : 'cvType');
    }
    await store.save(id, application, { ticket, kind });
    return reply({ ok: true }, 201);
  } catch (error) {
    if (error instanceof StoreRefused) return error.problem === 'tooMany' ? reply({ ok: false }, 429) : wrong(error.problem);
    // Only the kind of error: its text can hold a file name or an address.
    console.error(`[careers] not saved: ${error instanceof Error ? error.name : 'unknown'}`);
    return reply({ ok: false }, 502);
  }
}

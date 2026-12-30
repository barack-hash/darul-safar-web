import type { NextRequest } from 'next/server';
import { fromOurPages, reply } from '@/lib/careers/guard';
import { isTicket, keepPretendUpload, pretendStore } from '@/lib/careers/pretend-store';
import { MAX_CV_BYTES } from '@/lib/careers/rules';
import { applicationStore } from '@/lib/careers/store';

/** Plays the private storage in tests on one computer. On the real website this address does not exist. */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ ticket: string }> }) {
  const { ticket } = await params;
  if (applicationStore() !== pretendStore || !isTicket(ticket)) return reply({ ok: false }, 404);
  if (!fromOurPages(request)) return reply({ ok: false }, 403);
  const parts: Uint8Array[] = [];
  let size = 0;
  if (request.body)
    for await (const part of request.body as unknown as AsyncIterable<Uint8Array>) {
      size += part.length;
      if (size > MAX_CV_BYTES) return reply({ ok: false }, 413);
      parts.push(part);
    }
  return (await keepPretendUpload(ticket, Buffer.concat(parts))) ? reply({ ok: true }, 200) : reply({ ok: false }, 409);
}

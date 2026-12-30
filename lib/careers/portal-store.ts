import 'server-only';
import { openJob } from '@/lib/jobs';
import { StoreRefused, type ApplicationStore } from './store';

// The real storage: the staff portal, in its private file store. Only managers can read what lies there.
// The portal checks the file and the answers again itself. How the two speak: darul-safar-docs/careers/ADDRESS.md

const PORTAL = new URL('/api/careers/receive', process.env.LEAD_INGRESS_URL || 'https://dar-al-safar.eiqora.com/api/leads/receive').href;
const REFUSED = ['cvLost', 'cvBig', 'cvType', 'tooMany'] as const;

/** Phones may send CVs only to this address. next.config.ts allows exactly the same one. */
const filesOrigin = () => {
  const typed = process.env.CAREERS_FILES_ORIGIN?.trim();
  return typed && URL.canParse(typed) ? new URL(typed).origin : null;
};

export const portalIsSet = () => !!process.env.LEAD_INGRESS_SECRET?.trim() && filesOrigin() !== null;

async function ask(what: Record<string, unknown>): Promise<Record<string, unknown>> {
  const response = await fetch(PORTAL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-lead-ingress-secret': process.env.LEAD_INGRESS_SECRET?.trim() ?? '' },
    body: JSON.stringify(what),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(25_000),
  });
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (response.ok && body.ok === true) return body;
  const problem = REFUSED.find((one) => one === body.problem);
  if (problem) throw new StoreRefused(problem);
  throw new Error('portal');
}

/** A link of the file store, and of nothing else. */
function fileLink(value: unknown): string {
  if (typeof value !== 'string' || !URL.canParse(value) || new URL(value).origin !== filesOrigin()) throw new Error('link');
  return value;
}

export const portalStore: ApplicationStore = {
  async openUpload(sender) {
    const { ticket, url, headers } = await ask({ do: 'open', sender });
    return { ticket: String(ticket), url: fileLink(url), headers: headers as Record<string, string> };
  },
  async readUpload(ticket) {
    const { url } = await ask({ do: 'read', ticket });
    if (url === null) return null;
    const file = await fetch(fileLink(url), { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(20_000) });
    if (!file.ok) throw new Error('file');
    return new Uint8Array(await file.arrayBuffer());
  },
  async dropUpload(ticket) {
    await ask({ do: 'drop', ticket });
  },
  async isSaved(id) {
    return (await ask({ do: 'saved', id })).saved === true;
  },
  async save(id, application, { ticket }) {
    await ask({ do: 'save', id, ticket, application, jobTitle: openJob(application.role)?.words.en.title ?? application.role });
  },
};

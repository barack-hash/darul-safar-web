import 'server-only';
import { randomBytes } from 'node:crypto';
import { access, link, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ApplicationStore } from './store';

// Pretend storage for tests on one computer: plain files in a temporary folder. Only made-up applicants.

const HOME = join(tmpdir(), 'darul-safar-careers-pretend');
const waiting = (ticket: string) => join(HOME, 'waiting', ticket);
const saved = (id: string) => join(HOME, 'applications', `${id}.json`);

export const isTicket = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);

/** Keeps the sent file. false: there is one already. */
export async function keepPretendUpload(ticket: string, bytes: Uint8Array): Promise<boolean> {
  await mkdir(join(HOME, 'waiting'), { recursive: true });
  return writeFile(waiting(ticket), bytes, { flag: 'wx' }).then(
    () => true,
    () => false,
  );
}

export const pretendStore: ApplicationStore = {
  async openUpload() {
    const ticket = randomBytes(16).toString('hex');
    return { ticket, url: `/api/careers/pretend/${ticket}`, headers: {} };
  },
  readUpload: (ticket) =>
    readFile(waiting(ticket)).then(
      (bytes) => bytes,
      () => null,
    ),
  dropUpload: (ticket) => rm(waiting(ticket), { force: true }),
  isSaved: (id) =>
    access(saved(id)).then(
      () => true,
      () => false,
    ),
  async save(id, application, { ticket, kind }) {
    await Promise.all(['cv', 'applications'].map((folder) => mkdir(join(HOME, folder), { recursive: true })));
    const cv = `${randomBytes(16).toString('hex')}.${kind}`;
    await rename(waiting(ticket), join(HOME, 'cv', cv));
    const draft = join(HOME, 'applications', `${randomBytes(8).toString('hex')}.part`);
    await writeFile(draft, JSON.stringify({ id, at: new Date().toISOString(), ...application, cv }, null, 2));
    // `link` never writes over an application that is there already.
    await link(draft, saved(id));
    await rm(draft);
  },
};

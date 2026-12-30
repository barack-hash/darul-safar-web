import 'server-only';
import type { FileKind } from './files';
import { portalIsSet, portalStore } from './portal-store';
import { pretendStore } from './pretend-store';
import type { Application } from './rules';

// The one place that knows where applications are kept: in the staff portal (owner's decision, 30 December 2026), or in a pretend storage for tests.
// Without a storage the form says honestly that it cannot take applications, and offers WhatsApp and phone.
//
// The way of a CV: the server gives permission for one upload, the phone sends the file straight to the storage
// (Vercel refuses large files on the way through a normal route), then the server looks at the file and saves the application.
//
// What the portal does:
// - keeps CVs private: no public address, opened only by managers after sign-in, with links that stop working after minutes;
// - accepts one upload for each permission, never writes over a file, refuses more than MAX_CV_BYTES;
// - deletes uploads that no application belongs to, after one day.

export type UploadPermission = {
  /** Random, impossible to guess. The later request names the file with it. */
  ticket: string;
  /** Where the phone sends the file with PUT. */
  url: string;
  headers: Record<string, string>;
};

/** The storage said no for a reason that the visitor can do something about. Nothing was saved. */
export class StoreRefused extends Error {
  constructor(readonly problem: 'cvLost' | 'cvBig' | 'cvType' | 'tooMany') {
    super(problem);
    this.name = 'StoreRefused';
  }
}

export interface ApplicationStore {
  /** `sender`: the visitor's internet address, only for the limit against robots. */
  openUpload(sender: string): Promise<UploadPermission>;
  /** The whole file. null when it is not there. */
  readUpload(ticket: string): Promise<Uint8Array | null>;
  dropUpload(ticket: string): Promise<void>;
  isSaved(id: string): Promise<boolean>;
  /** Keeps the application together with its CV. Throws when anything was not saved. The same id is never saved twice. */
  save(id: string, application: Application, cv: { ticket: string; kind: FileKind }): Promise<void>;
}

/** null: there is no storage, so no application can be taken. */
export function applicationStore(): ApplicationStore | null {
  // Never on Vercel, not even by mistake: files there disappear, and somebody would read "received" for nothing.
  if (process.env.CAREERS_STORE === 'portal') return portalIsSet() ? portalStore : null;
  if (process.env.CAREERS_STORE === 'pretend' && !process.env.VERCEL) return pretendStore;
  return null;
}

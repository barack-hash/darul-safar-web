import 'server-only';
import type { FileKind } from './files';
import { pretendStore } from './pretend-store';
import type { Application } from './rules';

// The one place that knows where applications are kept. NOT DECIDED YET: today there is only a pretend storage for tests.
// Without a storage the form says honestly that it cannot take applications, and offers WhatsApp and phone.
//
// The way of a CV: the server gives permission for one upload, the phone sends the file straight to the storage
// (Vercel refuses large files on the way through a normal route), then the server looks at the file and saves the application.
//
// What a real storage must do:
// - keep CVs private: no public address, opened only by the hiring team after sign-in, with links that stop working after minutes;
// - accept one upload for each permission, never write over a file, refuse more than MAX_CV_BYTES;
// - delete uploads that no application belongs to, after one day.
// If its address is not our own, add exactly that address to `connect-src` in next.config.ts.

export type UploadPermission = {
  /** Random, impossible to guess. The later request names the file with it. */
  ticket: string;
  /** Where the phone sends the file with PUT. */
  url: string;
  headers: Record<string, string>;
};

export interface ApplicationStore {
  openUpload(): Promise<UploadPermission>;
  /** The whole file. null when it is not there. */
  readUpload(ticket: string): Promise<Uint8Array | null>;
  dropUpload(ticket: string): Promise<void>;
  isSaved(id: string): Promise<boolean>;
  /** Moves the CV to its last place under a new random name and keeps the application. Throws when anything was not saved. The same id is never saved twice. */
  save(id: string, application: Application, cv: { ticket: string; kind: FileKind }): Promise<void>;
}

/** null: there is no storage, so no application can be taken. */
export function applicationStore(): ApplicationStore | null {
  // Never on Vercel, not even by mistake: files there disappear, and somebody would read "received" for nothing.
  if (process.env.CAREERS_STORE === 'pretend' && !process.env.VERCEL) return pretendStore;
  return null;
}

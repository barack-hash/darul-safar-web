"use client";

import type { ApplicationDraft, Problem } from '@/lib/careers/rules';

export type Outcome = { state: 'saved' } | { state: 'closed' } | { state: 'failed' } | { state: 'wrong'; problems: Problem[] };

type Answer = { status: number; body: { problems?: Problem[]; ticket?: string; url?: string; headers?: Record<string, string> } };

/** Long enough for a slow connection; a connection that never answers must end too. */
const WAIT_MS = 25_000;

async function post(address: string, body: string): Promise<Answer> {
  const stop = new AbortController();
  const timer = window.setTimeout(() => stop.abort(), WAIT_MS);
  try {
    const response = await fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: stop.signal });
    return { status: response.status, body: await response.json().catch(() => ({})) };
  } finally {
    window.clearTimeout(timer);
  }
}

/** XMLHttpRequest, because fetch cannot say how much has been sent. It gives up when nothing moves for a while, not after a fixed time. */
function put(url: string, headers: Record<string, string>, file: File, onPart: (percent: number) => void): Promise<boolean> {
  return new Promise((done) => {
    const request = new XMLHttpRequest();
    let timer = 0;
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => request.abort(), WAIT_MS * 2);
    };
    request.upload.onprogress = (event) => {
      wait();
      if (event.lengthComputable) onPart(Math.floor((event.loaded / event.total) * 100));
    };
    request.onloadend = () => {
      window.clearTimeout(timer);
      done(request.status >= 200 && request.status < 300);
    };
    request.open('PUT', url);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    wait();
    request.send(file);
  });
}

const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');

/**
 * Sends applications from one open page. It remembers what arrived, so "send again" after a broken connection
 * does not send the CV twice and never saves the same application twice.
 */
export function makeSender() {
  let sentFile: { file: File; ticket: string } | null = null;
  let last: { content: string; id: string } | null = null;

  return async (draft: ApplicationDraft, file: File, extra: { website: string; spent: number }, onPart: (percent: number | null) => void): Promise<Outcome> => {
    try {
      if (sentFile?.file !== file) {
        sentFile = null;
        onPart(0);
        const permission = await post('/api/careers/cv', String(file.size));
        const { ticket, url, headers, problems } = permission.body;
        if (permission.status === 503) return { state: 'closed' };
        if (problems?.length) return { state: 'wrong', problems };
        if (permission.status !== 201 || !ticket || !url) return { state: 'failed' };
        if (!(await put(url, headers ?? {}, file, onPart))) return { state: 'failed' };
        sentFile = { file, ticket };
      }
      onPart(null);
      const content = JSON.stringify({ ...draft, cv: sentFile.ticket });
      if (last?.content !== content) last = { content, id: randomId() };
      const { status, body } = await post('/api/careers', JSON.stringify({ ...draft, ...extra, cv: sentFile.ticket, id: last.id }));
      if (status === 201) return { state: 'saved' };
      if (status === 503) return { state: 'closed' };
      if (body.problems?.some((problem) => problem.startsWith('cv'))) sentFile = null;
      return body.problems?.length ? { state: 'wrong', problems: body.problems } : { state: 'failed' };
    } catch {
      return { state: 'failed' };
    }
  };
}

"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SavedRequest } from '@/lib/booking';
import { whatsappUrl } from '@/lib/site';

/**
 * Opens WhatsApp in a new tab, so this page stays and can say what happened. Call it straight from the press, never after waiting.
 * Browsers inside Telegram, Facebook and TikTok often block new tabs; then WhatsApp opens in this tab.
 */
export function openChat(message: string): void {
  const url = whatsappUrl(message);
  const tab = window.open(url, '_blank');
  if (tab) tab.opener = null;
  else window.location.href = url;
}

/** True only when the server says the request is in the staff portal. Never throws. */
async function save(request: SavedRequest): Promise<boolean> {
  try {
    const response = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      // Lets it finish when WhatsApp opens in this same tab.
      keepalive: true,
      // The server gives up after 8 seconds; this is for a connection that never answers.
      signal: 'timeout' in AbortSignal ? AbortSignal.timeout(12_000) : undefined,
    });
    return response.status === 201;
  } catch {
    return false;
  }
}

export type SendState = 'idle' | 'opening' | 'saved' | 'failed';

const SAME_MS = 5 * 60_000;
/** Read again after WhatsApp opened in this tab and the visitor came back. */
type Mark = { at: number; state: SendState; message: string };

const read = <T,>(key: string): T | null => {
  try {
    return JSON.parse(window.sessionStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked or full: the form still works, it only does not remember.
  }
};

/** What somebody typed, kept until it is sent: a reload or a lost connection does not empty the form. */
export function useDraft<T extends object>(key: string, empty: T) {
  const [draft, setDraft] = useState<T>(empty);
  const first = useRef(empty);
  useEffect(() => {
    const kept = read<Partial<T>>(`ds-form-${key}`);
    if (kept && typeof kept === 'object') setDraft((now) => ({ ...now, ...kept }));
  }, [key]);
  const change = useCallback(
    (part: Partial<T>) =>
      setDraft((now) => {
        const next = { ...now, ...part };
        write(`ds-form-${key}`, next);
        return next;
      }),
    [key],
  );
  /** After it was saved: nothing stays in the browser. The page still shows it until the visitor starts again. */
  const forget = useCallback(() => write(`ds-form-${key}`, null), [key]);
  const clear = useCallback(() => {
    forget();
    setDraft(first.current);
  }, [forget]);
  return { draft, change, forget, clear };
}

/**
 * One press: WhatsApp opens and the request is saved, side by side. Neither waits for the other.
 * `send` does nothing while a request is on its way, and a request that was saved is not saved again within five minutes.
 */
export function useSending(key: string, onSaved: () => void) {
  const [state, setState] = useState<SendState>('idle');
  const [message, setMessage] = useState('');
  const busy = useRef(false);
  const last = useRef<{ request: SavedRequest; body: string } | null>(null);
  const done = useRef<{ body: string; at: number } | null>(null);
  const markKey = `ds-sent-${key}`;

  useEffect(() => {
    const mark = read<Mark>(markKey);
    if (!mark || Date.now() - mark.at > SAME_MS) return;
    setMessage(mark.message);
    // The page was left before the answer came. We do not know, so we do not say it was saved.
    setState(mark.state === 'saved' ? 'saved' : 'failed');
  }, [markKey]);

  const store = useCallback(
    (request: SavedRequest, text: string) => {
      busy.current = true;
      setState('opening');
      const finish = (saved: boolean) => {
        busy.current = false;
        setState(saved ? 'saved' : 'failed');
        write(markKey, { at: Date.now(), state: saved ? 'saved' : 'failed', message: text } satisfies Mark);
        if (saved) {
          done.current = { body: JSON.stringify(request), at: Date.now() };
          onSaved();
        }
      };
      const body = JSON.stringify(request);
      if (done.current?.body === body && Date.now() - done.current.at < SAME_MS) finish(true);
      else void save(request).then(finish);
    },
    [markKey, onSaved],
  );

  const send = useCallback(
    (request: SavedRequest, text: string) => {
      if (busy.current) return;
      last.current = { request, body: JSON.stringify(request) };
      setMessage(text);
      write(markKey, { at: Date.now(), state: 'opening', message: text } satisfies Mark);
      store(request, text);
      openChat(text);
    },
    [markKey, store],
  );

  /** Saves again without opening WhatsApp again. Only possible while the page still knows the request. */
  const retry = useCallback(() => {
    if (!busy.current && last.current) store(last.current.request, message);
  }, [message, store]);

  const reset = useCallback(() => {
    write(markKey, null);
    setState('idle');
  }, [markKey]);

  return { state, message, send, retry: last.current ? retry : null, reset };
}

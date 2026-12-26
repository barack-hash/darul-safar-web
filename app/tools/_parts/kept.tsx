"use client";

import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

/** A value that stays in this browser. `check` turns what was stored back into a safe value. */
export function useKept<T>(key: string, empty: T, check: (kept: unknown) => T | null) {
  const [value, setValue] = useState<T>(empty);
  const read = useRef(check);
  useEffect(() => {
    try {
      const kept = read.current(JSON.parse(localStorage.getItem(key) ?? 'null'));
      if (kept !== null) setValue(kept);
    } catch {
      // Nothing kept, or storage is blocked.
    }
  }, [key]);
  const save = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // It still works until the page is closed.
    }
  };
  return [value, save] as const;
}

/** Needs two presses, because what somebody planned cannot come back. */
export function ClearButton({ onClear }: { onClear: () => void }) {
  const { t } = useLanguage();
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const timer = setTimeout(() => setSure(false), 5000);
    return () => clearTimeout(timer);
  }, [sure]);
  return (
    <button
      type="button"
      onClick={() => {
        if (sure) onClear();
        setSure(!sure);
      }}
      className={`inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4 ${sure ? 'text-red' : 'text-ink-2 hover:text-ink'}`}
    >
      <Trash2 className="h-5 w-5 shrink-0" aria-hidden />
      <span aria-live="polite">{sure ? t.tools.sure : t.tools.clear}</span>
    </button>
  );
}

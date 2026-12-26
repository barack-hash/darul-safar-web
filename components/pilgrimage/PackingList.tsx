"use client";

import { Check, HeartPulse, Shirt, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

const ITEMS = {
  worship: ['ihram', 'soap'],
  papers: ['passport', 'visa', 'vaccine'],
  comfort: ['sandals', 'mat', 'medicine'],
} as const;
type Group = keyof typeof ITEMS;
type Item = (typeof ITEMS)[Group][number];

const GROUPS: [Group, LucideIcon][] = [
  ['worship', Shirt],
  ['papers', Wallet],
  ['comfort', HeartPulse],
];
const TOTAL = Object.values(ITEMS).flat().length;
const KEY = 'darulsafar-packing';

/** Kept in this browser only. Works without a connection, so the offline page can show it too. */
export default function PackingList() {
  const { t } = useLanguage();
  const text = t.umrah.packing;
  const [packed, setPacked] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      const known: readonly string[] = Object.values(ITEMS).flat();
      if (Array.isArray(kept)) setPacked(kept.filter((one) => known.includes(one)));
    } catch {
      // Nothing kept, or storage is blocked.
    }
  }, []);

  const save = (next: Item[]) => {
    setPacked(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // The ticks still work until the page is closed.
    }
  };

  const all = packed.length === TOTAL;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <p role="status" className="flex min-h-11 items-center gap-2 font-semibold text-green-deep">
          {all ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden /> : null}
          {all ? text.done : text.count.replace('{count}', String(packed.length))}
        </p>
        {packed.length ? (
          <button type="button" onClick={() => save([])} className="inline-flex min-h-11 items-center font-semibold text-ink-2 underline decoration-2 underline-offset-4 hover:text-ink">
            {text.clear}
          </button>
        ) : null}
      </div>
      <div aria-hidden className="mt-1 flex gap-1.5">
        {Array.from({ length: TOTAL }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < packed.length ? 'bg-green' : 'bg-line-strong'}`} />
        ))}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
        {GROUPS.map(([group, Icon]) => (
          <section key={group} aria-labelledby={`pack-${group}`}>
            <h3 id={`pack-${group}`} className="h-card flex items-center gap-2.5">
              <Icon className="h-6 w-6 shrink-0 text-green" strokeWidth={1.75} aria-hidden />
              {text[group]}
            </h3>
            <ul className="mt-2">
              {ITEMS[group].map((item) => {
                const on = packed.includes(item);
                return (
                  <li key={item} className="border-b border-line">
                    <label className="flex min-h-14 cursor-pointer items-center gap-3.5 py-2.5">
                      <input type="checkbox" className="peer sr-only" checked={on} onChange={() => save(on ? packed.filter((one) => one !== item) : [...packed, item])} />
                      <span
                        aria-hidden
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green ${on ? 'border-green bg-green text-white' : 'border-line-strong'}`}
                      >
                        {on ? <Check className="h-5 w-5" strokeWidth={3} /> : null}
                      </span>
                      <span className={`min-w-0 leading-snug ${on ? 'text-muted' : ''}`}>{text[item]}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

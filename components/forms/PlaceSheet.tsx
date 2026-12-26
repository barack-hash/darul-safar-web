"use client";

import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { cleanPlace, typedPlace } from '@/lib/places';
import { Sheet } from './Sheet';

/** `also`: other words that find this place, such as the English name. */
export type PlaceOption = { value: string; name: string; detail?: string; also?: string };

type Props = { title: string; options: PlaceOption[]; quick: readonly string[]; chosen: string; showCode?: boolean; onPick: (value: string) => void; onClose: () => void };

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');

/** A list to choose a city or country from. Somebody whose city is not in the list can use the name they typed. */
export function PlaceSheet({ title, options, quick, chosen, showCode = false, onPick, onClose }: Props) {
  const { t } = useLanguage();
  const [word, setWord] = useState('');
  const input = useRef<HTMLInputElement>(null);

  // With a mouse the cursor goes to the search box. On a phone it does not: the keyboard would cover the list.
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus();
  }, []);

  const wanted = plain(word.trim());
  const found = useMemo(() => {
    if (!wanted) return options;
    const hits = options.filter((option) => plain(`${option.name} ${option.detail ?? ''} ${option.also ?? ''} ${option.value}`).includes(wanted));
    // A code or the beginning of a name comes first.
    const rank = (option: PlaceOption) => (plain(option.value) === wanted ? 0 : plain(option.name).startsWith(wanted) ? 1 : 2);
    return hits.sort((a, b) => rank(a) - rank(b));
  }, [options, wanted]);

  const typed = cleanPlace(word);
  const row = (option: PlaceOption) => (
    <li key={option.value}>
      <button
        type="button"
        onClick={() => onPick(option.value)}
        aria-pressed={option.value === chosen}
        className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-start transition-colors hover:bg-sunk ${option.value === chosen ? 'bg-green-soft' : ''}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{option.name}</span>
          {option.detail ? <span className="block text-[15px] leading-snug text-muted">{option.detail}</span> : null}
        </span>
        {showCode ? <span className="code text-lg text-green-deep">{option.value}</span> : null}
      </button>
    </li>
  );

  return (
    <Sheet title={title} tall onClose={onClose}>
      <form
        className="px-5 pb-3 pt-1 sm:px-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (wanted && found[0]) onPick(found[0].value);
          else if (typed.length > 1) onPick(typedPlace(typed));
        }}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
        <input ref={input} type="text" enterKeyHint="done" autoComplete="off" value={word} onChange={(event) => setWord(event.target.value)} placeholder={t.form.search} aria-label={t.form.search} maxLength={40} className="field !ps-12 placeholder:text-muted" />
        </div>
      </form>
      {/* Read out while somebody types: the first places that fit, or that none was found. */}
      <p role="status" className="sr-only">
        {wanted ? (found.length ? found.slice(0, 3).map((option) => option.name).join(', ') : t.form.noMatch) : ''}
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-line px-2 pb-6 pt-2 sm:px-3">
        {wanted ? (
          <>
            <ul>{found.map(row)}</ul>
            {found.length === 0 ? <p className="px-3 pt-4 text-ink-2">{t.form.noMatch}</p> : null}
            {typed.length > 1 && !found.some((option) => plain(option.name) === wanted) ? (
              <button type="button" onClick={() => onPick(typedPlace(typed))} className="mt-2 flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-start font-semibold text-green-deep hover:bg-sunk">
                <span className="min-w-0 flex-1 break-words">{t.form.use.replace('{name}', typed)}</span>
                <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden />
              </button>
            ) : null}
          </>
        ) : (
          <>
            <p className="px-3 pb-1 pt-3 text-[15px] font-semibold text-muted">{t.form.quick}</p>
            <ul>{options.filter((option) => quick.includes(option.value)).map(row)}</ul>
            <p className="px-3 pb-1 pt-5 text-[15px] font-semibold text-muted">{t.form.all}</p>
            <ul>{options.filter((option) => !quick.includes(option.value)).map(row)}</ul>
          </>
        )}
      </div>
    </Sheet>
  );
}

"use client";

import { useEffect, useRef, useState } from 'react';
import { OROMO_DAYS, OROMO_MONTHS } from '@/lib/days';
import css from './calendar.module.css';

/** `n`: which day of the trip, from 1. `word`: "Day" in the language of the page. */
type Trip = { n: number; word: string; what: string; where: string };
type Page = { key: string; n: number; head: string; big: string; foot: string; what: string; where: string };

/**
 * A desk calendar on two rings. Without a trip the top page shows today on the visitor's own calendar, in the language of the page, with 1 2 3.
 * With a trip it shows that day of the trip and the words typed for it. A later day: the page flips over the rings. An earlier one, or the trip cleared: the page comes back.
 * The page is empty until the browser knows the day: the website was built on another day. Only decoration.
 */
export default function Calendar({ lang, trip }: { lang: string; trip?: Trip | null }) {
  // In the browser the day is known from the first drawing; only the page as it was built has an empty page.
  const [now, setNow] = useState<Date | null>(() => (typeof window === 'undefined' ? null : new Date()));
  useEffect(() => setNow(new Date()), []);
  const word = (how: Intl.DateTimeFormatOptions) => {
    if (!now) return '';
    if (lang === 'om') return how.weekday ? OROMO_DAYS[now.getDay()] : OROMO_MONTHS[now.getMonth()];
    try {
      return new Intl.DateTimeFormat(`${lang === 'en' ? 'en-GB' : lang}-u-ca-gregory-nu-latn`, how).format(now);
    } catch {
      return '';
    }
  };
  const page: Page = trip
    ? { key: `day ${trip.n}`, n: trip.n, head: `${trip.word} ${trip.n}`, big: String(trip.n), foot: '', what: trip.what, where: trip.where }
    : { key: 'today', n: 0, head: word({ weekday: 'long' }), big: now ? String(now.getDate()) : '', foot: word({ month: 'long' }), what: '', where: '' };

  // The page that was shown before stays for the half second of the turn.
  const last = useRef(page), [old, setOld] = useState<{ page: Page; back: boolean } | null>(null);
  if (last.current.key !== page.key) {
    const was = last.current;
    last.current = page;
    setOld({ page: was, back: page.n < was.n });
  } else last.current = page;
  useEffect(() => {
    if (!old) return;
    const timer = setTimeout(() => setOld(null), 700);
    return () => clearTimeout(timer);
  }, [old]);

  const draw = (p: Page, move?: 'away' | 'in') => (
    <div key={p.key + (move ?? '')} className={css.page} data-ready={now || p.n ? '' : undefined} data-move={move} suppressHydrationWarning onAnimationEnd={move ? () => setOld(null) : undefined}>
      <span className={css.week} suppressHydrationWarning>{p.head || '\u00a0'}</span>
      {p.what || p.where ? (
        <span className={css.words}>
          <b dir="auto">{p.what}</b>
          <span dir="auto">{p.where}</span>
        </span>
      ) : (
        <span className={css.day} suppressHydrationWarning>{p.big || '\u00a0'}</span>
      )}
      <span className={css.month} suppressHydrationWarning>{p.foot || '\u00a0'}</span>
    </div>
  );
  return (
    <div className={css.calendar}>
      <div className={css.easel}>
        <i className={css.back} />
        {old?.back ? draw(old.page) : draw(page)}
        {old ? (old.back ? draw(page, 'in') : draw(old.page, 'away')) : null}
        <i className={css.ring} data-n="0" />
        <i className={css.ring} data-n="1" />
      </div>
    </div>
  );
}

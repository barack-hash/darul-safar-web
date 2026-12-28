"use client";

import { PlaneLanding, PlaneTakeoff, UserRound, UsersRound, type LucideIcon } from 'lucide-react';
import { useRef } from 'react';
import { LogoMark } from '@/components/brand/LogoMark';
import { showDay } from '@/lib/days';
import { useFollow } from './follow';
import { useTurn } from './turn';
import css from './boarding-pass.module.css';

export type PassPlace = { code: string; city: string } | null;
export type BoardingPassProps = {
  from: PassPlace;
  to: PassPlace;
  /** days such as 2027-02-02. `back` is null for one way */
  depart: string;
  back: string | null;
  people: number;
  name: string;
  labels: { title: string; example: string; from: string; to: string; city: string; date: string; leave: string; back: string; people: string; name: string };
  lang: string;
  dir: 'ltr' | 'rtl';
  /** The id of the form this pass belongs to. On phones and tablets a slim pass stays under the menu while the visitor is in it. */
  along: string;
  className?: string;
};

/** Letters turn over like on an old airport board whenever the code changes */
function Code({ value }: { value: string }) {
  return (
    <span className={`code ${css.code}`} data-empty={!value || undefined}>
      {(value || '–––').split('').map((letter, i) => <span key={`${i}${letter}`} className={css.letter} style={{ animationDelay: `${i * 70}ms` }}>{letter}</span>)}
    </span>
  );
}

/**
 * A pass of paper that fills in while the visitor types. It is an example: no airline, no price, no barcode.
 * With a way back a second pass comes out from behind the first.
 * The slim pass says the same once more, so screen readers do not hear it.
 */
export default function BoardingPass({ from, to, depart, back, people, name, labels, lang, dir, along, className = '' }: BoardingPassProps) {
  const box = useRef<HTMLDivElement>(null);
  useTurn(box);
  const following = useFollow(box, along);
  const place = (where: PassPlace, word: string) => (
    <div className={css.place}>
      <span className={css.word}>{word}</span>
      {where && !where.code ? <span className={css.big} dir="auto">{where.city}</span> : <Code value={where?.code ?? ''} />}
      {where && !where.code ? null : <span className={css.city} data-empty={!where || undefined}>{where?.city ?? labels.city}</span>}
    </div>
  );
  const cell = (Icon: LucideIcon, word: string, value: string, empty: string, size: 'half' | 'most' | 'less' | 'all', seats = 0) => (
    <div className={css.cell} data-size={size}>
      <dt className={css.word}><Icon aria-hidden className={`${css.icon} rtl:-scale-x-100`} />{word}</dt>
      <dd className={css.value} data-empty={!value || undefined}><span key={value ? 'full' : 'empty'} dir="auto" className={css.fill}>{value || empty}</span>{seats && seats < 6 ? <span aria-hidden className={css.seats}>{Array.from({ length: seats }, (_, i) => <i key={i} />)}</span> : null}</dd>
    </div>
  );
  const short = (where: PassPlace) => where?.code || where?.city || '–––';

  const end = (where: PassPlace) => (where && !where.code ? <span className={css.name} dir="auto">{where.city}</span> : <Code value={where?.code ?? ''} />);
  const day = (Icon: LucideIcon, value: string) => (
    <span className={css.day} data-empty={!value || undefined}><Icon className={`${css.icon} rtl:-scale-x-100`} /><span key={value ? 'full' : 'empty'} className={css.fill}>{showDay(value, lang) || labels.date}</span></span>
  );

  return (
    <>
    <div ref={box} dir={dir} role="group" aria-label={labels.title} className={`${css.scene} ${className}`}>
      <div aria-hidden className={css.shadow} />
      <div className={css.sway}>
        <div className={css.turn}>
          <div aria-hidden className={css.second} data-on={back !== null || undefined}>
            <PlaneLanding className={`${css.icon} rtl:-scale-x-100`} />
            <span className={css.way}><bdi>{short(to)}</bdi><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 rtl:-scale-x-100"><path d="M4 12h15M13 6l6 6-6 6" /></svg><bdi>{short(from)}</bdi></span>
            <span className={css.when}>{showDay(back, lang)}</span>
          </div>

          <div className={css.pass}>
            <div className={css.head}>
              <LogoMark variant="small" size={30} planeColor="#c4e4e9" />
              <span className={css.title}>{labels.title}</span>
              <span className={css.example}>{labels.example}</span>
            </div>

            <div className={css.route}>
              {place(from, labels.from)}
              <svg aria-hidden viewBox="0 0 160 52" className={css.arc} data-on={to ? '1' : undefined}>
                <path d="M10 40A96.7 96.7 0 0 1 150 40" className={css.plan} />
                <g key={to ? to.code || 'typed' : 'none'}>
                  <path d="M10 40A96.7 96.7 0 0 1 150 40" pathLength={1} className={css.drawn} />
                  <circle cx="150" cy="40" r="5" className={css.end} />
                  <g className={css.fly}><path d="M94.5 10c0 1.2-1.7 2-3.6 2h-6.2l-6.6 9.6h-3.2l3.3-9.6h-6.4l-2.6 3.3h-2.6l1.7-5.3-1.7-5.3h2.6l2.6 3.3h6.4l-3.3-9.6h3.2l6.6 9.6h6.2c1.9 0 3.6.8 3.6 2Z" /></g>
                </g>
                <circle cx="10" cy="40" r="5" className={css.start} data-on={from ? '1' : undefined} />
              </svg>
              {place(to, labels.to)}
            </div>

            <dl className={css.foot}>
              {/* always two rows, so the form under the pass does not jump while somebody types */}
              {cell(PlaneTakeoff, labels.leave, showDay(depart, lang), labels.date, 'half')}
              {back === null ? cell(UsersRound, labels.people, people ? String(people) : '', '–', 'half', people) : cell(PlaneLanding, labels.back, showDay(back, lang), labels.date, 'half')}
              {cell(UserRound, labels.name, name, '–', back === null ? 'all' : 'most')}
              {back === null ? null : cell(UsersRound, labels.people, people ? String(people) : '', '–', 'less', people)}
            </dl>
            <div aria-hidden className={css.light} />
          </div>
        </div>
      </div>
    </div>

      <div aria-hidden dir={dir} className={css.slim} data-on={following || undefined}>
        <span className={css.stub}><LogoMark variant="small" size={22} planeColor="#c4e4e9" /></span>
        <span className={css.trip}>
          {end(from)}
          <svg viewBox="0 0 64 20" className={css.line} data-on={to ? '1' : undefined}>
            <path d="M5 10H59" className={css.plan} />
            <g key={to ? to.code || 'typed' : 'none'}>
              <path d="M5 10H59" pathLength={1} className={css.drawn} />
              <circle cx="59" cy="10" r="3.5" className={css.end} />
              <g className={css.glide}><path transform="translate(-16 4) scale(.6)" d="M94.5 10c0 1.2-1.7 2-3.6 2h-6.2l-6.6 9.6h-3.2l3.3-9.6h-6.4l-2.6 3.3h-2.6l1.7-5.3-1.7-5.3h2.6l2.6 3.3h6.4l-3.3-9.6h3.2l6.6 9.6h6.2c1.9 0 3.6.8 3.6 2Z" /></g>
            </g>
            <circle cx="5" cy="10" r="3.5" className={css.start} data-on={from ? '1' : undefined} />
          </svg>
          {end(to)}
        </span>
        <span className={css.days}>
          {day(PlaneTakeoff, depart)}
          {back === null ? null : day(PlaneLanding, back)}
        </span>
        <span className={css.count}><UsersRound className={css.icon} />{people || '–'}</span>
      </div>
    </>
  );
}

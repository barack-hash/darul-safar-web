"use client";

import { Check, FileText, Globe, Phone } from 'lucide-react';
import { useRef } from 'react';
import { useTurn } from './turn';
import css from './passport.module.css';

export type PassportProps = {
  /** how many steps are finished */
  stage: 0 | 1 | 2 | 3;
  /** the name to show on the first stamp, or null */
  country: string | null;
  /** the kind of visa to show on the second stamp, such as "Work", or null */
  kind: string | null;
  /** true only when the request is really saved: puts the tick with "Sent" */
  sent: boolean;
  labels: { title: string; example: string; where: string; what: string; reach: string; sent: string };
  className?: string;
};

/**
 * A made-up passport: no state, no coat of arms. It lies closed until the first step is done, then it opens, and every finished step puts a stamp on the page.
 * A stamp says what the visitor has done, never what an office decides. The only tick is on "Sent".
 * People who listen to the page hear a list of the stamps that are there, not the empty places.
 */
export default function Passport({ stage, country, kind, sent, labels, className = '' }: PassportProps) {
  const box = useRef<HTMLDivElement>(null);
  useTurn(box);
  const steps = [{ word: labels.where, done: country, Icon: Globe }, { word: labels.what, done: kind, Icon: FileText }, { word: labels.reach, done: null, Icon: Phone }];
  const open = stage > 0 || sent || undefined;

  return (
    <div ref={box} role="group" aria-label={labels.title} className={`${css.scene} ${className}`}>
      <div aria-hidden className={css.shadow} data-open={open} />
      <div className={css.sway}>
        <div className={css.book} data-open={open}>
          <div aria-hidden className={css.back} />
          <div className={css.page}>
            {/* After a reload only "Sent" is known: no empty places then. */}
            <ol className={css.stamps} hidden={sent && stage === 0}>
              {steps.map(({ word, done: name, Icon }, i) => {
                const done = stage > i;
                return (
                  <li key={i} aria-hidden={!done || undefined} className={css.spot} data-done={done || undefined}>
                    <span key={done ? 'done' : 'open'} className={css.stamp}>
                      <Icon aria-hidden className={css.icon} strokeWidth={2.4} />
                      <span dir="auto" className={css.word}>{(done && name) || word}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className={css.cover}>
            <div className={css.front}>
              <svg aria-hidden viewBox="0 0 64 64" className={css.sign} fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="32" cy="32" r="22" /><ellipse cx="32" cy="32" rx="9.5" ry="22" /><path d="M10 32h44M13.6 20.5h36.8M13.6 43.5h36.8" /><circle cx="32" cy="32" r="28" strokeDasharray="1 4.86" strokeLinecap="round" strokeWidth="2.4" /></svg>
              <p className={css.title}>{labels.title}</p>
              <p className={css.example}>{labels.example}</p>
            </div>
            <div className={css.inside}>
              <p aria-hidden className={css.title}>{labels.title}</p>
              <p aria-hidden className={css.example}>{labels.example}</p>
              {sent ? (
                <p className={css.sent}><Check aria-hidden className={css.icon} strokeWidth={3.2} /><span dir="auto">{labels.sent}</span></p>
              ) : (
                <div aria-hidden className={css.way}>{steps.map((s, i) => <i key={i} data-done={stage > i || undefined}>{i + 1}</i>)}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

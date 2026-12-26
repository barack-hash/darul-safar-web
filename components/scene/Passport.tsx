"use client";

import { Check, FileText, Globe } from 'lucide-react';
import { useRef } from 'react';
import { useTurn } from './turn';
import css from './passport.module.css';

export type PassportProps = {
  /** how many steps are finished */
  stage: 0 | 1 | 2 | 3;
  /** the name to show on the first stamp, or null */
  country: string | null;
  labels: { title: string; example: string; where: string; what: string; reach: string };
  className?: string;
};

/**
 * A made-up passport: no state, no coat of arms. It lies closed until the first step is done, then it opens, and every finished step puts a stamp on the page.
 * The stamps are a list for people who listen to the page.
 */
export default function Passport({ stage, country, labels, className = '' }: PassportProps) {
  const box = useRef<HTMLDivElement>(null);
  useTurn(box);
  const steps = [{ word: labels.where, Icon: Globe }, { word: labels.what, Icon: FileText }, { word: labels.reach, Icon: Check }];

  return (
    <div ref={box} role="group" aria-label={labels.title} className={`${css.scene} ${className}`}>
      <div aria-hidden className={css.shadow} data-open={stage > 0 || undefined} />
      <div className={css.sway}>
        <div className={css.book} data-open={stage > 0 || undefined}>
          <div aria-hidden className={css.back} />
          <div className={css.page}>
            <ol className={css.stamps}>
              {steps.map(({ word, Icon }, i) => {
                const done = stage > i;
                return (
                  <li key={i} className={css.spot} data-done={done || undefined}>
                    <span key={done ? 'done' : 'open'} className={css.stamp}>
                      <Icon aria-hidden className={css.icon} strokeWidth={2.4} />
                      <span dir="auto" className={css.word}>{i === 0 && done && country ? country : word}</span>
                    </span>
                    {done ? <span className="sr-only">✓</span> : null}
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
            <div aria-hidden className={css.inside}>
              <p className={css.title}>{labels.title}</p>
              <p className={css.example}>{labels.example}</p>
              <div className={css.way}>{steps.map((s, i) => <i key={i} data-done={stage > i || undefined}>{stage > i ? <Check className="h-3.5 w-3.5" strokeWidth={3.5} /> : null}</i>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

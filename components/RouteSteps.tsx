"use client";

import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import styles from './route-steps.module.css';

export type RouteStep = { title: string; text: string; icon: LucideIcon | ComponentType<{ className?: string }> };

/**
 * Steps drawn as one flight: a line from the first stop to the last, with a small plane at the end.
 * Down the page on phones, across it on wide screens (`down`: always down the page, with smaller stops). The line fills with color while the visitor scrolls, where the browser can do that.
 * On the home page the plane of the logo flies along the line and is its tip (components/scene/Guide.tsx finds the line and its circles by data-guide).
 */
export default function RouteSteps({ steps, down = false }: { steps: RouteStep[]; down?: boolean }) {
  return (
    <ol data-guide="route" className={`${styles.route} ${down ? styles.down : styles.across}`} style={{ '--stops': steps.length } as React.CSSProperties}>
      {steps.map(({ title, text, icon: Icon }, i) => (
        <li key={title} className={styles.stop}>
          <span data-guide-mark className={styles.mark}>
            <Icon className={down ? 'h-6 w-6' : 'h-7 w-7'} aria-hidden />
          </span>
          <div className={styles.words}>
            <h3 className="text-lead font-bold">
              <span className="text-green-deep">{i + 1}.</span> {title}
            </h3>
            <p className="mt-1 text-ink-2">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

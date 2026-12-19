"use client";

import React from 'react';
import { MessageCircle, type LucideIcon } from 'lucide-react';

type PackageCardProps = {
  title: string;
  description: string;
  inclusions: string[];
  /** One icon per inclusion, in the same order. */
  icons: LucideIcon[];
  ctaLabel: string;
  onCtaClick: () => void;
  className?: string;
};

/**
 * One Umrah package. What is included is shown as a grid of small tiles,
 * each with its own icon, instead of a long tick list.
 */
export default function PackageCard({
  title,
  description,
  inclusions,
  icons,
  ctaLabel,
  onCtaClick,
  className = '',
}: PackageCardProps) {
  return (
    <article className={`flex h-full flex-col ${className}`}>
      <h3 className="font-serif text-2xl font-black leading-tight tracking-[-0.02em] text-slate-950 md:text-3xl">
        {title}
      </h3>
      <p className="mt-1.5 text-[15px] leading-6 text-slate-600">{description}</p>

      <ul className="mt-4 grid flex-grow grid-cols-2 gap-2.5">
        {inclusions.map((item, idx) => {
          const Icon = icons[idx] ?? icons[icons.length - 1];
          // An odd last item takes the full width so the grid ends evenly.
          const wide = inclusions.length % 2 === 1 && idx === inclusions.length - 1;
          return (
            <li
              key={`${item}-${idx}`}
              className={`rounded-2xl bg-emerald-50/70 p-3 ring-1 ring-emerald-100/80 ${
                wide ? 'col-span-2 flex items-center gap-3' : ''
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 ring-1 ring-emerald-100">
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <span className={`block text-sm font-semibold leading-snug text-slate-800 ${wide ? '' : 'mt-2'}`}>
                {item}
              </span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onCtaClick}
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 text-[15px] font-black text-white transition hover:bg-emerald-800 active:scale-[0.98]"
      >
        <MessageCircle className="h-5 w-5" aria-hidden />
        {ctaLabel}
      </button>
    </article>
  );
}

"use client";

import React from 'react';
import { Check, MessageCircle } from 'lucide-react';

type PackageCardProps = {
  title: string;
  description: string;
  inclusions: string[];
  /** Small line drawing shown in the circle. */
  motif: React.ReactNode;
  ctaLabel: string;
  onCtaClick: () => void;
};

/** One Umrah package: drawing, name, what is included, and a WhatsApp button. */
export default function PackageCard({ title, description, inclusions, motif, ctaLabel, onCtaClick }: PackageCardProps) {
  return (
    <article className="flex h-full flex-col rounded-[1.75rem] border border-white/80 bg-white/80 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] md:p-8">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
          <svg
            aria-hidden
            viewBox="0 0 48 48"
            className="h-8 w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {motif}
          </svg>
        </div>
        <h3 className="font-serif text-2xl font-black leading-tight tracking-[-0.02em] text-slate-950 md:text-3xl">
          {title}
        </h3>
      </div>

      <p className="mt-3 text-[15px] leading-6 text-slate-600">{description}</p>

      <ul className="mt-4 flex-grow space-y-2.5 border-t border-slate-200/70 pt-4">
        {inclusions.map((item, idx) => (
          <li key={`${item}-${idx}`} className="flex items-start gap-3 text-[15px] leading-6 text-slate-700">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onCtaClick}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 text-[15px] font-black text-white transition hover:bg-emerald-800 active:scale-[0.98]"
      >
        <MessageCircle className="h-5 w-5" aria-hidden />
        {ctaLabel}
      </button>
    </article>
  );
}

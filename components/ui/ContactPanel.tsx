"use client";

import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { contactLabels } from '@/lib/labels';
import { openWhatsApp, telHref } from '@/lib/site';

type ContactPanelProps = {
  title: string;
  subtitle?: string;
  /** White button. Defaults to opening WhatsApp. */
  primaryLabel?: string;
  onPrimary?: () => void;
  whatsappMessage?: string;
};

/** Closing green panel with the faint star lattice and the two contact buttons. */
export default function ContactPanel({
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  whatsappMessage = 'Salam Darul Safar, I would like to ask about your services.',
}: ContactPanelProps) {
  const { lang } = useLanguage();
  const labels = contactLabels[lang];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 md:px-8 md:pb-28">
      <div className="relative overflow-hidden rounded-[2rem] bg-emerald-900 p-6 text-white md:p-12">
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.07]" stroke="currentColor" strokeWidth="1">
          <defs>
            <pattern id="contact-panel-pattern" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#contact-panel-pattern)" stroke="none" />
        </svg>

        <div className="relative">
          <h2 className="max-w-2xl text-balance font-serif text-2xl font-black leading-tight tracking-[-0.02em] md:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="mt-3 max-w-2xl text-base leading-7 text-white/85 md:text-lg">{subtitle}</p>}

          <div className="mt-6 grid grid-cols-1 gap-3 sm:flex">
            <button
              type="button"
              onClick={onPrimary ?? (() => openWhatsApp(whatsappMessage))}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-3 text-center text-[15px] font-black leading-tight text-emerald-900 transition hover:bg-emerald-50 active:scale-95 sm:px-7 sm:text-base"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
              {primaryLabel ?? labels.whatsapp}
            </button>
            <a
              href={telHref}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-white/30 px-3 text-center text-[15px] font-black leading-tight text-white transition hover:bg-white/10 active:scale-95 sm:px-7 sm:text-base"
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden />
              {labels.call}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

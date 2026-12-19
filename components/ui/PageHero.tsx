"use client";

import React from 'react';
import { getImageProps } from 'next/image';
import { MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { contactLabels } from '@/lib/labels';
import { openWhatsApp, telHref } from '@/lib/site';

type PageHeroProps = {
  image: string;
  alt: string;
  title: string;
  subtitle: string;
  /** Tailwind object-position classes for the landscape photo crop. */
  imageClassName?: string;
  /** Portrait photo (9:16) shown on phones instead of the landscape one. */
  portraitImage?: string;
  /** Size and offset classes that place the subject of the portrait photo above the text. */
  portraitClassName?: string;
  /** Green button. Defaults to opening WhatsApp. */
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryIcon?: React.ReactNode;
  /** Message pre-filled when the green button opens WhatsApp. */
  whatsappMessage?: string;
};

/**
 * Full-bleed page hero. The photo runs edge to edge under the see-through
 * header and its bottom edge fades into the page background.
 */
export default function PageHero({
  image,
  alt,
  title,
  subtitle,
  imageClassName = 'object-center',
  portraitImage,
  portraitClassName = '-top-[20%] h-[120%]',
  primaryLabel,
  onPrimary,
  primaryIcon,
  whatsappMessage = 'Salam Darul Safar, I would like to ask about your services.',
}: PageHeroProps) {
  const { lang } = useLanguage();
  const labels = contactLabels[lang];
  // Phones get the portrait photo, wider screens the landscape one.
  // The browser downloads only the one it needs.
  const { props: wide } = getImageProps({ src: image, alt, fill: true, priority: true, sizes: '100vw' });
  const { props: tall } = getImageProps({
    src: portraitImage ?? image,
    alt,
    fill: true,
    priority: true,
    sizes: '100vw',
  });

  const fade = 'linear-gradient(to bottom, black calc(100% - 8rem), transparent)';

  return (
    <section className="relative isolate flex min-h-[88svh] w-full flex-col justify-end md:min-h-[82vh]">
      <div className="absolute inset-0 -z-10" style={{ maskImage: fade, WebkitMaskImage: fade }}>
        <picture>
          <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tall.src}
            srcSet={tall.srcSet}
            sizes="100vw"
            alt={alt}
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-x-0 w-full object-cover ${
              portraitImage ? `${portraitClassName} object-center` : 'top-0 h-full'
            } md:top-0 md:h-full ${imageClassName.split(' ').filter((c) => c.startsWith('md:')).join(' ') || 'md:object-center'} ${
              portraitImage ? '' : imageClassName
            }`}
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/10" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-slate-950/55 to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-slate-950/55 via-slate-950/10 to-transparent md:block" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pb-36 md:pt-40">
        <h1 className="max-w-4xl text-balance font-serif text-[2rem] font-black leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_12px_35px_rgba(0,0,0,0.35)] md:text-6xl md:leading-[1] md:tracking-[-0.045em] lg:text-7xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-6 text-white/90 md:mt-6 md:text-xl md:leading-9">{subtitle}</p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:flex md:mt-8">
          <button
            type="button"
            onClick={onPrimary ?? (() => openWhatsApp(whatsappMessage))}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 text-center text-[15px] font-black leading-tight text-white shadow-[0_18px_40px_rgba(4,120,87,0.35)] transition-all hover:bg-emerald-800 active:scale-95 sm:px-7 sm:text-base"
          >
            {primaryIcon ?? <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />}
            {primaryLabel ?? labels.whatsapp}
          </button>
          <a
            href={telHref}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-3 text-center text-[15px] font-black leading-tight text-slate-900 transition-all hover:bg-slate-50 active:scale-95 sm:px-7 sm:text-base"
          >
            <Phone className="h-5 w-5 shrink-0" aria-hidden />
            {labels.call}
          </a>
        </div>
      </div>
    </section>
  );
}

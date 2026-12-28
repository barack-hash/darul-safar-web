"use client";

import { Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import type { PictureName } from '@/lib/pictures';
import { telHref, whatsappUrl } from '@/lib/site';
import { PictureFill } from './Photo';
import css from './picture.module.css';

type PageHeroProps = {
  /** A name from lib/pictures.ts */
  picture: PictureName;
  /** Empty when the picture only decorates. */
  alt: string;
  title: string;
  subtitle?: string;
  whatsappMessage?: string;
  className?: string;
  /** The page starts with a form: on a phone the picture is lower, so the first question is on the first screen. */
  low?: boolean;
  /** A picture by day, with deep ocean words. It has no edge: it reaches under the form that follows and melts into the white page. */
  light?: boolean;
  /** Stands under the text. Without it: the WhatsApp and call buttons. */
  children?: ReactNode;
};

/**
 * Picture at the top of a page, under the see-through header.
 * Phones and tablets: the subject is in the top part, the words below it. Computers: the words are at the start, the picture grows out of the dark at the end side.
 * `light`: a bright day over the full width instead, with the calm sky behind the words.
 */
export default function PageHero({ picture, alt, title, subtitle, whatsappMessage, className = '', low = false, light = false, children }: PageHeroProps) {
  const { t } = useLanguage();
  return (
    <section className={`relative isolate flex ${low ? 'md:min-h-[420px]' : 'min-h-[420px]'} flex-col justify-end lg:min-h-[30rem] ${light ? 'text-ink' : 'on-dark overflow-hidden bg-night text-white'} ${className}`}>
      {light ? (
        <div data-scene className={css.day}>
          <PictureFill name={picture} alt={alt} sizes="100vw" quality={75} priority mirror />
        </div>
      ) : (
        <div className="absolute inset-y-0 end-0 -z-10 w-full lg:w-[72%]">
          <PictureFill name={picture} alt={alt} sizes="(min-width: 1024px) 72vw, 100vw" quality={60} priority mirror />
          <div className={css.shade} />
        </div>
      )}
      {/* The space above the words is where the picture is seen. */}
      <div aria-hidden className={`shrink-0 md:h-52 lg:h-36 ${low ? css.low : 'h-44'}`} />
      <div className={light ? undefined : css.words}>
        <div className={`wrap lg:pb-16 ${low ? 'pb-5 md:pb-10' : 'pb-10'}`}>
          <h1 className="h-hero max-w-3xl">{title}</h1>
          {subtitle ? <p className={`mt-3 max-w-read text-lead ${light ? '' : 'text-white/90'}`}>{subtitle}</p> : null}
          {children ?? (
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappUrl(whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                <WhatsAppIcon className="h-6 w-6 shrink-0" />
                {t.contact.whatsapp}
              </a>
              <a href={telHref} className="btn btn-glass">
                <Phone className="h-5 w-5 shrink-0" aria-hidden />
                {t.contact.call}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import type { CSSProperties } from 'react';
import { sourcesOf, type PictureName } from '@/lib/pictures';
import css from './picture.module.css';

type FillProps = {
  name: PictureName;
  alt: string;
  /** How wide the picture is shown, as in the `sizes` of an <img>. */
  sizes: string;
  /** At the top of the page: load it first. All others wait until they are nearly in view. */
  priority?: boolean;
  /** 60 for dark pictures behind words, 75 for all others. */
  quality?: 60 | 75;
  /** Turn it round for Arabic, so the subject stays on the far side of the words. */
  mirror?: boolean;
};

/** Fills the box around it, always to all four edges. The browser takes the phone or the wide file, never both. */
export function PictureFill({ name, alt, sizes, priority = false, quality = 75, mirror = false }: FillProps) {
  const { phone, wide, focus, tint, wideFrom } = sourcesOf(name, quality);
  return (
    <picture>
      <source media={`(min-width: ${wideFrom}px)`} srcSet={wide.srcSet} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={phone.src}
        srcSet={phone.srcSet}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={`${css.fill} ${mirror ? 'rtl:-scale-x-100' : ''}`}
        style={{ '--phone': focus[0], '--tablet': focus[wideFrom > 768 ? 0 : 1], '--wide': focus[1], backgroundColor: tint } as CSSProperties}
      />
    </picture>
  );
}

type PhotoProps = { name: PictureName; alt: string; sizes: string; className?: string; priority?: boolean };

/** `className` goes on the outer box and sets its size and corners; the picture fills the box. The box keeps its place while the picture loads. */
export default function Photo({ name, alt, sizes, className = '', priority }: PhotoProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <PictureFill name={name} alt={alt} sizes={sizes} priority={priority} mirror={name === 'office-map'} />
    </div>
  );
}

import type { ReactNode } from 'react';

/** The pictures the pages ask for by name; the files behind them are in lib/pictures.ts. */
export type PictureName = 'ticketing-hero' | 'visas-hero' | 'tools-hero' | 'service-umrah' | 'service-flights' | 'service-visas' | 'office-map';

/**
 * `className` goes on the outer <section>, which is `relative isolate`. The page sets the height and where the words stand.
 * `children` are drawn above the scene. The words are at the bottom on the start side; keep the middle and the top for the scene.
 */
export type CrossingProps = { labels: { fly: string; again: string; skip: string; look: string }; className?: string; children?: ReactNode };

/** The same rules for `className` and `children`. */
export type LightCourtProps = { className?: string; children?: ReactNode };

export type PassPlace = { code: string; city: string } | null;
/** `depart` and `back` are days such as 2027-02-02; `back` is null for one way. Use showDay() from lib/days.ts with `lang`. */
export type BoardingPassProps = {
  from: PassPlace;
  to: PassPlace;
  depart: string;
  back: string | null;
  people: number;
  name: string;
  labels: { title: string; example: string; from: string; to: string; city: string; date: string; leave: string; back: string; people: string; name: string };
  lang: string;
  dir: 'ltr' | 'rtl';
  className?: string;
};

/** `country` and `kind` are the words to show, or null. Each finished step adds one stamp; the tick with "Sent" comes only when `sent` is true. */
export type PassportProps = {
  stage: 0 | 1 | 2 | 3;
  country: string | null;
  kind: string | null;
  sent: boolean;
  labels: { title: string; example: string; where: string; what: string; reach: string; sent: string };
  className?: string;
};

/**
 * Dark picture at the top of a page, at least 420 px high. `children` stand under the text.
 * Without children the hero shows the WhatsApp and call buttons, as today.
 */
export type PageHeroProps = { picture: PictureName; alt: string; title: string; subtitle?: string; whatsappMessage?: string; className?: string; children?: ReactNode };

/** `className` goes on the outer box and sets its size and corners; the picture fills the box. */
export type PhotoProps = { name: PictureName; alt: string; sizes: string; className?: string; priority?: boolean };

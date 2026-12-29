// Every picture of the website, in one list. The files are in /pictures.
//
// To swap a picture: put a new file with the SAME NAME in /pictures and build. Nothing else changes.
// Each address holds a fingerprint of the file, so nobody can be shown an old copy of a picture that was replaced.
// ("-phone" files are upright and used on narrow screens, "-wide" files on tablets and computers.)

type Picture = {
  /** For narrow screens. Without it the wide file is used everywhere. */
  phone?: URL;
  wide: URL;
  /** Which part must stay visible when the picture is cut, "left top" in percent: phone, then wide. */
  focus?: [phone: string, wide: string];
  /** The phone file also on tablets, up to 1023 px, because there the wide file loses its subject. */
  tablet?: 'phone';
  /** Colour of the box until the picture is there. */
  tint: string;
  /** A drawing (svg) is sent as it is. */
  drawing?: true;
};

const list = {
  'ticketing-hero': {
    phone: new URL('../pictures/ticketing-hero-phone.jpg', import.meta.url),
    wide: new URL('../pictures/ticketing-hero-wide.jpg', import.meta.url),
    focus: ['50% 0%', '100% 42%'],
    tint: '#04231c',
  },
  'ticketing-day': {
    phone: new URL('../pictures/ticketing-day-phone.jpg', import.meta.url),
    wide: new URL('../pictures/ticketing-day-wide.jpg', import.meta.url),
    focus: ['100% 0%', '100% 0%'],
    tint: '#d9ebf7',
  },
  'visas-hero': {
    phone: new URL('../pictures/visas-hero-phone.jpg', import.meta.url),
    wide: new URL('../pictures/visas-hero-wide.jpg', import.meta.url),
    focus: ['50% 0%', '100% 100%'],
    tablet: 'phone',
    tint: '#04231c',
  },
  'visas-day': {
    phone: new URL('../pictures/visas-day-phone.jpg', import.meta.url),
    wide: new URL('../pictures/visas-day-wide.jpg', import.meta.url),
    focus: ['100% 0%', '100% 0%'],
    tint: '#eef3f5',
  },
  'tools-hero': {
    phone: new URL('../pictures/tools-hero-phone.jpg', import.meta.url),
    wide: new URL('../pictures/tools-hero-wide.jpg', import.meta.url),
    focus: ['50% 0%', '100% 60%'],
    tint: '#04231c',
  },
  'tools-day': {
    phone: new URL('../pictures/tools-day-phone.jpg', import.meta.url),
    wide: new URL('../pictures/tools-day-wide.jpg', import.meta.url),
    focus: ['100% 0%', '100% 0%'],
    tint: '#eef5f8',
  },
  'service-umrah': {
    phone: new URL('../pictures/service-umrah-phone.jpg', import.meta.url),
    wide: new URL('../pictures/service-umrah-wide.jpg', import.meta.url),
    focus: ['50% 55%', '72% 70%'],
    tint: '#b4bac0',
  },
  'service-flights': { wide: new URL('../pictures/service-flights.jpg', import.meta.url), focus: ['72% 50%', '58% 48%'], tint: '#9abddb' },
  'service-visas': { wide: new URL('../pictures/service-visas.jpg', import.meta.url), focus: ['62% 50%', '62% 78%'], tint: '#b2b6ba' },
  'office-map': {
    phone: new URL('../pictures/office-map-phone.svg', import.meta.url),
    wide: new URL('../pictures/office-map-wide.svg', import.meta.url),
    tint: '#eef3f0',
    drawing: true,
  },
} satisfies Record<string, Picture>;

export type PictureName = keyof typeof list;
export const PICTURES: Record<PictureName, Picture> = list;

/** Sizes the server may make; the same numbers are in next.config.ts. */
const PHONE_WIDTHS = [256, 384, 480, 640, 828];
const WIDE_WIDTHS = [256, 384, 640, 828, 1080, 1280, 1536];

/**
 * The address of a smaller copy, as AVIF or WebP, whichever the browser reads (made by Next.js, see `images` in next.config.ts).
 * Written by hand because next/image would add its code to every page.
 */
const copy = (file: string, width: number, quality: number) => `/_next/image?url=${encodeURIComponent(file)}&w=${width}&q=${quality}`;

export function sourcesOf(name: PictureName, quality: 60 | 75) {
  const { phone, wide, focus, tint, drawing, tablet } = PICTURES[name];
  const set = (url: URL, widths: number[]) => {
    const file = url.toString();
    return drawing ? { src: file, srcSet: file } : { src: copy(file, widths[widths.length - 2], quality), srcSet: widths.map((w) => `${copy(file, w, quality)} ${w}w`).join(', ') };
  };
  return { phone: set(phone ?? wide, PHONE_WIDTHS), wide: set(wide, WIDE_WIDTHS), focus: focus ?? ['50% 50%', '50% 50%'], tint, wideFrom: tablet ? 1024 : 768 };
}

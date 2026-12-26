"use client";

// Simple placeholders with the agreed props, so the pages work before the real scenes and pictures exist. Not a design proposal.
import { FileText, MoonStar, Phone, Plane, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { showDay } from '@/lib/days';
import { telHref, whatsappUrl } from '@/lib/site';
import type { BoardingPassProps, CrossingProps, LightCourtProps, PageHeroProps, PassportProps, PhotoProps, PictureName } from './contracts';

const night = 'relative isolate overflow-hidden bg-night text-white on-dark';

export function Crossing({ labels, className = '', children }: CrossingProps) {
  return (
    <section className={`${night} ${className}`}>
      <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
        <defs>
          <linearGradient id="si-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#03141a" />
            <stop offset=".55" stopColor="#0f3b3a" />
            <stop offset=".56" stopColor="#07352f" />
            <stop offset="1" stopColor="#04211f" />
          </linearGradient>
          <radialGradient id="si-moon">
            <stop offset="0" stopColor="#d7e9ea" stopOpacity=".55" />
            <stop offset="1" stopColor="#d7e9ea" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#si-sky)" />
        <circle cx="960" cy="230" r="210" fill="url(#si-moon)" />
        <circle cx="960" cy="230" r="44" fill="#e8f3f2" />
        <path d="M860 520h200M880 548h160M900 580h120M916 618h88" stroke="#9fcfc9" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
        <path d="M560 540C700 330 900 300 1090 430" fill="none" stroke="#f0d98a" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        <circle cx="560" cy="540" r="7" fill="#d4af37" />
        <circle cx="1090" cy="430" r="7" fill="#d4af37" />
      </svg>
      <button type="button" className="btn btn-glass btn-sm absolute end-5 top-24 lg:top-28">
        <Plane className="h-5 w-5" aria-hidden />
        {labels.fly}
      </button>
      {children}
    </section>
  );
}

export function LightCourt({ className = '', children }: LightCourtProps) {
  return (
    <section className={`${night} ${className}`}>
      <svg aria-hidden viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 h-full w-full">
        <defs>
          <linearGradient id="si-wall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0b3f34" />
            <stop offset="1" stopColor="#04231c" />
          </linearGradient>
          <linearGradient id="si-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d3a2" stopOpacity=".75" />
            <stop offset="1" stopColor="#d4af37" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <rect width="1440" height="700" fill="url(#si-wall)" />
        {[640, 880, 1120, 1360].map((x) => (
          <path key={x} d={`M${x - 85} 700V330c0-70 60-95 85-150 25 55 85 80 85 150v370z`} fill="url(#si-light)" />
        ))}
      </svg>
      {children}
    </section>
  );
}

export function PageHero({ title, subtitle, whatsappMessage, className = '', children }: PageHeroProps) {
  const { t } = useLanguage();
  return (
    <section className={`${night} flex min-h-[420px] flex-col justify-end ${className}`}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_10%,#1d5a5c_0%,transparent_70%),linear-gradient(170deg,#06382b,#04231c)]" />
      <div className="wrap pb-10 pt-28 lg:pb-16 lg:pt-36">
        <h1 className="h-hero max-w-3xl">{title}</h1>
        {subtitle ? <p className="mt-3 max-w-xl text-white/85 lg:text-lg">{subtitle}</p> : null}
        {children ?? (
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={whatsappUrl(whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              <WhatsAppIcon className="h-6 w-6" />
              {t.contact.whatsapp}
            </a>
            <a href={telHref} className="btn btn-glass">
              <Phone className="h-5 w-5" aria-hidden />
              {t.contact.call}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

const PHOTO_ICONS: Partial<Record<PictureName, LucideIcon>> = { 'service-umrah': MoonStar, 'service-flights': Plane, 'service-visas': FileText };

export function Photo({ name, alt, className = '' }: PhotoProps) {
  const Icon = PHOTO_ICONS[name];
  const map = name === 'office-map';
  return (
    <div role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`relative overflow-hidden ${map ? 'bg-[#eef3f0]' : 'bg-gradient-to-br from-[#d9ece3] via-[#eef4ee] to-[#f6ead0]'} ${className}`}>
      {map ? (
        <svg aria-hidden viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          <path d="M-20 330C240 300 420 360 640 270S1020 170 1220 210" stroke="#fff" strokeWidth="46" />
          <path d="M700-20C690 130 730 210 720 290s-40 160-20 260M250-20c30 140 10 220 40 330s-10 160 0 230M980-20c-20 120 40 200 20 320s20 160 10 240" stroke="#fff" strokeWidth="24" />
          <path d="M-20 120c200 20 480-30 740 20s360 20 500 0M-20 460c220-20 460 20 720-10s360 0 520 10" stroke="#fff" strokeWidth="14" />
          <circle cx="722" cy="246" r="46" fill="#047857" fillOpacity=".14" />
          <path d="M722 262c-14-18-24-30-24-44a24 24 0 0 1 48 0c0 14-10 26-24 44z" fill="#047857" />
          <circle cx="722" cy="217" r="9" fill="#fff" />
        </svg>
      ) : Icon ? (
        <Icon aria-hidden strokeWidth={1} className="absolute end-[10%] top-1/2 h-2/3 w-auto -translate-y-1/2 text-green/25" />
      ) : null}
    </div>
  );
}

export function BoardingPass({ from, to, depart, back, people, name, labels, lang, dir, className = '' }: BoardingPassProps) {
  const cell = (label: string, value: string) => (
    <div className="min-w-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd dir="auto" className="text-base font-semibold [overflow-wrap:anywhere] rtl:text-right">{value || '–'}</dd>
    </div>
  );
  return (
    <div dir={dir} className={`rounded-3xl bg-white text-ink shadow-card ring-1 ring-line ${className}`}>
      <div className="flex items-center justify-between gap-3 rounded-t-3xl bg-green-deep px-5 py-3 text-white">
        <span className="font-semibold">{labels.title}</span>
        <span className="text-[13px] text-white/85">{labels.example}</span>
      </div>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 pb-4 pt-5">
        <div>
          <p className="code text-[32px] leading-none">{from?.code || '– – –'}</p>
          <p className="mt-1.5 max-w-28 truncate text-[15px] text-ink-2">{from?.city ?? labels.from}</p>
        </div>
        <svg aria-hidden viewBox="0 0 120 44" className="h-11 w-full text-green rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 38C34 4 86 4 114 38" strokeDasharray={to ? '100' : '2 7'} pathLength={to ? 100 : undefined} strokeDashoffset="0" className="transition-all duration-700" />
          <circle cx="6" cy="38" r="3.5" fill="currentColor" />
          <circle cx="114" cy="38" r="3.5" fill={to ? 'currentColor' : 'white'} />
        </svg>
        <div className="text-end">
          <p className="code text-[32px] leading-none">{to?.code || '– – –'}</p>
          <p className="mt-1.5 max-w-28 truncate text-[15px] text-ink-2">{to?.city ?? labels.to}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t-2 border-dashed border-line px-5 py-4 sm:grid-cols-4 lg:grid-cols-2">
        {cell(labels.leave, showDay(depart, lang))}
        {cell(labels.back, back ? showDay(back, lang) : '')}
        {cell(labels.name, name)}
        {cell(labels.people, String(people || ''))}
      </dl>
    </div>
  );
}

export function Passport({ stage, country, labels, className = '' }: PassportProps) {
  const stamps = [labels.where, labels.what, labels.reach];
  return (
    <div className={`rounded-3xl bg-white p-5 text-ink shadow-card ring-1 ring-line ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold">{labels.title}</p>
        <p className="text-[13px] text-muted">{labels.example}</p>
      </div>
      <ol className="mt-4 grid grid-cols-3 gap-3">
        {stamps.map((word, i) => {
          const done = stage > i;
          return (
            <li key={word} className={`grid aspect-square min-w-0 place-items-center rounded-full border-2 px-1 text-center text-[15px] font-semibold leading-tight transition-all duration-500 ${done ? 'rotate-[-8deg] border-green text-green' : 'border-dashed border-line-strong text-muted'}`}>
              <span className="max-w-full break-words">{i === 0 && country ? country : word}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

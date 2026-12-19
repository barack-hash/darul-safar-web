"use client";

import React from 'react';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Plane
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { MAP_PATH, OFFICE_ADDRESS, openWhatsApp, telHref } from '@/lib/site';

export default function HomePage() {
  const { t, lang } = useLanguage();

  // Labels for the two hero buttons.
  const heroButtons = {
    en: { whatsapp: 'WhatsApp us', call: 'Call us' },
    ar: { whatsapp: 'راسلنا واتساب', call: 'اتصل بنا' },
    am: { whatsapp: 'በዋትስአፕ ይጻፉ', call: 'ይደውሉልን' },
    om: { whatsapp: 'WhatsApp nuuf barreessaa', call: 'Nuuf bilbilaa' },
  }[lang];

  // "How booking works" section, office block and tool links.
  const how = {
    en: {
      title: 'How booking works',
      sub: 'Four simple steps, from your first message to departure.',
      steps: [
        ['Message or call us', 'Tell us where you want to go, when, and how many travelers.'],
        ['Get your options', 'We reply with flight, visa and hotel options and the price.'],
        ['Confirm at the office', 'Visit us in Torhailoch with your passport to confirm your booking.'],
        ['Travel', 'Receive your ticket and travel documents, and message us any time you have a question.'],
      ],
      office: 'Visit our office',
      map: 'Open in Google Maps',
      tools: 'Useful tools',
      track: 'Track a flight',
      convert: 'Convert currency',
    },
    ar: {
      title: 'كيف يتم الحجز',
      sub: 'أربع خطوات بسيطة، من أول رسالة حتى السفر.',
      steps: [
        ['راسلنا أو اتصل بنا', 'أخبرنا بوجهتك وموعد السفر وعدد المسافرين.'],
        ['استلم الخيارات', 'نرسل لك خيارات الطيران والتأشيرة والفندق مع السعر.'],
        ['أكّد الحجز في المكتب', 'زر مكتبنا في تور هايلوتش ومعك جواز السفر لتأكيد الحجز.'],
        ['سافر', 'استلم تذكرتك ووثائق السفر، وراسلنا في أي وقت إذا كان لديك سؤال.'],
      ],
      office: 'زر مكتبنا',
      map: 'افتح في خرائط جوجل',
      tools: 'أدوات مفيدة',
      track: 'تتبّع رحلة',
      convert: 'تحويل العملات',
    },
    am: {
      title: 'ቦታ ማስያዝ እንዴት ይሰራል',
      sub: 'ከመጀመሪያ መልእክት እስከ ጉዞ በአራት ቀላል ደረጃዎች።',
      steps: [
        ['ይጻፉልን ወይም ይደውሉ', 'የት፣ መቼ እና ስንት ተጓዦች እንደሆኑ ይንገሩን።'],
        ['አማራጮችዎን ይቀበሉ', 'የበረራ፣ የቪዛ እና የሆቴል አማራጮችን ከዋጋ ጋር እንልክልዎታለን።'],
        ['በቢሮአችን ያረጋግጡ', 'ፓስፖርትዎን ይዘው ጦር ኃይሎች ቢሮአችን በመምጣት ያረጋግጡ።'],
        ['ይጓዙ', 'ትኬትዎን እና የጉዞ ሰነዶችዎን ይቀበሉ፤ ጥያቄ ካለዎት በማንኛውም ጊዜ ይጻፉልን።'],
      ],
      office: 'ቢሮአችንን ይጎብኙ',
      map: 'በጉግል ካርታ ይክፈቱ',
      tools: 'ጠቃሚ መሳሪያዎች',
      track: 'በረራ ይከታተሉ',
      convert: 'ምንዛሬ ይቀይሩ',
    },
    om: {
      title: 'Akkaataa buukiin itti hojjetu',
      sub: 'Tarkaanfii salphaa afur, ergaa jalqabaa irraa hanga imalaatti.',
      steps: [
        ['Nuuf barreessaa ykn bilbilaa', "Eessa, yoom fi imaltoota meeqa akka ta'an nutti himaa."],
        ['Filannoowwan keessan argadhaa', 'Filannoo balalii, viizaa fi hoteelaa gatii waliin isiniif ergina.'],
        ['Waajjiratti mirkaneessaa', 'Paaspoortii keessan qabattanii waajjira keenya Torhailoch dhufuun mirkaneessaa.'],
        ['Imalaa', 'Tikeetii fi sanadoota imalaa keessan fudhadhaa; gaaffii yoo qabaattan yeroo kamiyyuu nuuf barreessaa.'],
      ],
      office: 'Waajjira keenya daawwadhaa',
      map: 'Google Maps irratti bani',
      tools: 'Meeshaalee fayyadan',
      track: 'Balalii hordofaa',
      convert: 'Maallaqa jijjiiraa',
    },
  }[lang];

  // Titles and one-line descriptions for the three service tiles.
  const tileText = {
    en: {
      umrah: ['Umrah', 'Visa, flights and hotel arranged together.'],
      tickets: ['Air tickets', 'International flights from Addis Ababa.'],
      visas: ['Visas', 'Help with visa applications and documents.'],
    },
    ar: {
      umrah: ['عمرة', 'التأشيرة والطيران والفندق معًا.'],
      tickets: ['تذاكر طيران', 'رحلات دولية من أديس أبابا.'],
      visas: ['تأشيرات', 'مساعدة في طلبات التأشيرة والمستندات.'],
    },
    am: {
      umrah: ['ዑምራ', 'ቪዛ፣ በረራ እና ሆቴል በአንድ ላይ።'],
      tickets: ['የአየር ትኬት', 'ዓለም አቀፍ በረራዎች ከአዲስ አበባ።'],
      visas: ['ቪዛ', 'በቪዛ ማመልከቻ እና ሰነዶች እገዛ።'],
    },
    om: {
      umrah: ['Umrah', 'Viizaa, balalii fi hoteela walitti.'],
      tickets: ['Tikeetii xiyyaaraa', 'Balalii idil-addunyaa Finfinnee irraa.'],
      visas: ['Viizaa', 'Gargaarsa iyyata viizaa fi sanadootaa.'],
    },
  }[lang];

  // Hero photos: portrait for phones, landscape for wide screens.
  const { props: heroTall } = getImageProps({
    src: '/hero-main-portrait.jpg',
    alt: '',
    width: 1125,
    height: 2000,
    priority: true,
    sizes: '100vw',
  });
  const { props: heroWide } = getImageProps({
    src: '/hero-main.jpg',
    alt: '',
    width: 2400,
    height: 1340,
    sizes: '100vw',
  });

  return (
    <motion.main
      initial={false}
      animate="show"
      transition={{ staggerChildren: 0.08 }}
      className="relative -mt-20 w-full overflow-hidden md:-mt-32"
    >
      {/* Soft app-wide atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-22rem] h-[46rem] w-[46rem] -translate-x-1/2 rounded-full bg-emerald-200/35 blur-3xl" />
        <div className="absolute right-[-16rem] top-[18rem] h-[36rem] w-[36rem] rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute bottom-[8rem] left-[-14rem] h-[34rem] w-[34rem] rounded-full bg-amber-100/55 blur-3xl" />
      </div>

      {/* FULL-BLEED HERO: the photo runs edge to edge, under the floating header */}
      <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end">
        {/* Photo layer. The mask fades its bottom edge out, so the photo melts
            into the page background instead of ending in a hard line. */}
        <div className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-9rem),transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_calc(100%-9rem),transparent)]">
          {/* Phones get the portrait photo, wider screens the landscape one.
              The browser downloads only the one it needs. */}
          <picture>
            <source media="(min-width: 768px)" srcSet={heroWide.srcSet} sizes="100vw" />
            <img
              {...heroTall}
              alt="Darul Safar premium travel experience"
              sizes="100vw"
              fetchPriority="high"
              className="absolute inset-x-0 -top-[8%] h-[108%] w-full object-cover object-center md:top-0 md:h-full"
            />
          </picture>

          {/* Darkening so the text stays readable over the photo */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/10" />
          {/* Top shade so the see-through header stays readable over the sky */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-slate-950/55 to-transparent" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-slate-950/55 via-slate-950/10 to-transparent md:block" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pb-40 md:pt-40">
          <p className="mb-5 hidden items-center gap-3 text-xs font-black uppercase tracking-[0.18em] text-white/85 md:inline-flex">
            {/* Darul Safar's own winged-globe mark, in white for use on the photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark-white.png" alt="" width={81} height={40} className="h-10 w-auto" />
            {t.hero.tag}
          </p>

          <h1 className="max-w-4xl text-balance font-serif text-[2rem] font-black leading-[1.08] tracking-[-0.03em] text-white md:text-7xl md:leading-[0.95] md:tracking-[-0.055em] drop-shadow-[0_12px_35px_rgba(0,0,0,0.35)] md:text-7xl lg:text-[6.4rem]">
            {t.hero.headline}
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-6 text-white/90 md:mt-6 md:text-xl md:leading-9">
            {t.ui.heroBar}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:flex md:mt-8">
            <button
              type="button"
              onClick={() => openWhatsApp('Salam Darul Safar, I would like to ask about your services.')}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 text-center text-[15px] font-black leading-tight text-white shadow-[0_18px_40px_rgba(4,120,87,0.35)] transition-all hover:bg-emerald-800 active:scale-95 sm:px-7 sm:text-base"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
              {heroButtons.whatsapp}
            </button>

            <a
              href={telHref}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-3 text-center text-[15px] font-black leading-tight text-slate-900 transition-all hover:bg-slate-50 active:scale-95 sm:px-7 sm:text-base"
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden />
              {heroButtons.call}
            </a>
          </div>
        </div>
      </section>

      {/* VALUE TILES: three small soft tiles that rise out of the photo fade.
          Each has its own line drawing and a faint background pattern. */}
      <section className="mx-auto -mt-16 w-full max-w-7xl px-4 pb-20 md:-mt-20 md:px-8 md:pb-28">
        <div className="grid grid-cols-3 gap-2.5 md:gap-5">
          {[
            {
              key: 'umrah',
              href: '/pilgrimage',
              title: tileText.umrah[0],
              desc: tileText.umrah[1],
              // The Kaaba under a crescent
              motif: (
                <>
                  <path d="M9 19l15-6 15 6v20l-15 6-15-6z" />
                  <path d="M9 19l15 6 15-6M24 25v20" />
                  <path d="M9 26l15 6 15-6" />
                  <path d="M27.5 3.5a4.5 4.5 0 1 0 3.2 7.6 5.4 5.4 0 0 1-3.2-7.6z" />
                </>
              ),
              // Eight-point star lattice
              pattern: (
                <path
                  d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"
                  fill="none"
                />
              ),
              size: 24
            },
            {
              key: 'tickets',
              href: '/ticketing',
              title: tileText.tickets[0],
              desc: tileText.tickets[1],
              // Globe with a flight route arcing over it
              motif: (
                <>
                  <circle cx="22" cy="27" r="15" />
                  <path d="M7 27h30M22 12c-6 4-6 26 0 30M22 12c6 4 6 26 0 30" />
                  <path d="M8 14C16 2 34 2 42 12" strokeDasharray="2.5 3.5" />
                  <path d="M42 12l-5.5-.8M42 12l-1.6-5.2" />
                </>
              ),
              // Curved dashed lines, like flight routes
              pattern: <path d="M0 22C8 8 20 8 28 22" fill="none" strokeDasharray="2 4" />,
              size: 28
            },
            {
              key: 'visas',
              href: '/visas',
              title: tileText.visas[0],
              desc: tileText.visas[1],
              // Passport with an entry stamp
              motif: (
                <>
                  <rect x="9" y="5" width="24" height="34" rx="3" />
                  <circle cx="21" cy="18" r="6" />
                  <path d="M15 18h12M21 12c-2.5 3-2.5 9 0 12M21 12c2.5 3 2.5 9 0 12" />
                  <path d="M15 31h12" />
                  <circle cx="35" cy="36" r="8" strokeDasharray="2.5 2.5" />
                  <path d="M31.5 36l2.5 2.5 4.5-5" />
                </>
              ),
              // Dotted grid, like stamps on a page
              pattern: <circle cx="2" cy="2" r="1.1" fill="currentColor" stroke="none" />,
              size: 14
            }
          ].map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="relative flex flex-col items-center overflow-hidden rounded-[1.6rem] border border-white/80 bg-white/80 px-2 pb-4 pt-4 text-center shadow-[0_18px_45px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:bg-white active:scale-[0.97] md:items-start md:rounded-[2rem] md:p-7 md:text-left"
            >
              <svg
                aria-hidden
                className="pointer-events-none absolute inset-0 h-full w-full text-emerald-900/[0.07]"
                stroke="currentColor"
                strokeWidth="1"
              >
                <defs>
                  <pattern
                    id={`tile-pattern-${item.key}`}
                    width={item.size}
                    height={item.size}
                    patternUnits="userSpaceOnUse"
                  >
                    {item.pattern}
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#tile-pattern-${item.key})`} stroke="none" />
              </svg>

              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100 md:h-20 md:w-20">
                <svg
                  aria-hidden
                  viewBox="0 0 48 48"
                  className="h-9 w-9 md:h-11 md:w-11"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {item.motif}
                </svg>
              </div>

              <h3 className="relative mt-3 text-balance text-[13px] font-black leading-tight tracking-tight text-slate-950 md:mt-5 md:text-lg">
                {item.title}
              </h3>
              <p className="relative mt-2 hidden text-sm leading-7 text-slate-600 md:block">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW BOOKING WORKS: four steps joined by a dashed route line */}
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
        <h2 className="font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-5xl">
          {how.title}
        </h2>
        <p className="mt-2 max-w-xl text-base leading-7 text-slate-600 md:mt-4 md:text-lg">{how.sub}</p>

        <ol className="mt-8 grid gap-0 md:mt-12 md:grid-cols-4 md:gap-6">
          {how.steps.map(([title, desc], i) => {
            const StepIcon = [MessageCircle, FileText, MapPin, Plane][i];
            return (
              <li key={title} className="relative flex gap-4 pb-8 last:pb-0 md:flex-col md:gap-5 md:pb-0">
                {/* Dashed line to the next step: down on phones, across on wide screens */}
                {i < how.steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-7 top-14 h-[calc(100%-3.5rem)] border-l-2 border-dashed border-emerald-700/25 md:left-14 md:top-7 md:h-0 md:w-[calc(100%-2rem)] md:border-l-0 md:border-t-2"
                  />
                )}
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-emerald-100">
                  <StepIcon className="h-6 w-6" aria-hidden />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">
                    {i + 1}
                  </span>
                </div>
                <div className="min-w-0 pt-1 md:pt-0">
                  <h3 className="text-lg font-black leading-tight tracking-tight text-slate-950">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-slate-600">{desc}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* OFFICE + TOOLS */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-24 md:px-8 md:pb-32">
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr] md:gap-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-emerald-900 p-6 text-white md:p-10">
            {/* Faint star lattice, the same pattern as the Umrah tile */}
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.07]" stroke="currentColor" strokeWidth="1">
              <defs>
                <pattern id="office-pattern" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z" fill="none" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#office-pattern)" stroke="none" />
            </svg>
            <div className="relative">
              <h2 className="font-serif text-2xl font-black tracking-[-0.02em] md:text-4xl">{how.office}</h2>
              <p className="mt-2 text-base leading-7 text-white/85 md:text-lg">{OFFICE_ADDRESS}</p>
              <a
                href={MAP_PATH}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-5 text-[15px] font-black text-emerald-900 transition hover:bg-emerald-50 active:scale-95"
              >
                <MapPin className="h-5 w-5" aria-hidden />
                {how.map}
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] md:p-8">
            <h2 className="text-lg font-black tracking-tight text-slate-950">{how.tools}</h2>
            <div className="mt-4 grid gap-2.5">
              <Link
                href="/tools"
                className="flex min-h-12 items-center gap-3 rounded-2xl bg-emerald-50 px-4 text-[15px] font-bold text-emerald-900 transition hover:bg-emerald-100 active:scale-[0.98]"
              >
                <Plane className="h-5 w-5 shrink-0" aria-hidden />
                {how.track}
              </Link>
              <Link
                href="/tools"
                className="flex min-h-12 items-center gap-3 rounded-2xl bg-emerald-50 px-4 text-[15px] font-bold text-emerald-900 transition hover:bg-emerald-100 active:scale-[0.98]"
              >
                <ArrowLeftRight className="h-5 w-5 shrink-0" aria-hidden />
                {how.convert}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </motion.main>
  );
}
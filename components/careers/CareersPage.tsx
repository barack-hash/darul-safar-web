"use client";

import { ArrowRight, Clock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useLanguage, type Lang } from '@/context/LanguageContext';
import type { OpenJob } from '@/lib/jobs';
import ApplyForm from './ApplyForm';
import { OtherWays } from './parts';
import { CAREERS_TEXTS } from './texts';

type Props = { jobs: OpenJob[]; upcoming: Record<Lang, string>[]; takes: boolean };

/** Every open job, and the form under the list. */
export default function CareersPage({ jobs, upcoming, takes }: Props) {
  const { lang } = useLanguage();
  const text = CAREERS_TEXTS[lang];
  return (
    <div className="wrap pb-20 pt-8 lg:pb-32 lg:pt-16">
      <h1 className="h-hero max-w-[18ch]">{text.title}</h1>
      <p className="mt-4 max-w-read text-lead text-ink-2">{text.sub}</p>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16">
        <div>
          {jobs.length ? (
            <section>
              <h2 className="h-section">{text.open}</h2>
              <ul className="mt-5 grid gap-4">
                {jobs.map(({ slug, words }) => (
                  <li key={slug}>
                    <Link href={`/careers/${slug}`} className="card group block p-5 transition-colors hover:border-green lg:p-7">
                      <span className="h-card block">{words[lang].title}</span>
                      <span className="mt-1 block text-ink-2">{words[lang].short}</span>
                      <span className="mt-4 grid gap-1.5 text-ink-2">
                        <span className="flex items-start gap-2">
                          <Clock className="mt-[0.2em] h-5 w-5 shrink-0 text-green" aria-hidden />
                          {words[lang].hours}
                        </span>
                        <span className="flex items-start gap-2">
                          <MapPin className="mt-[0.2em] h-5 w-5 shrink-0 text-green" aria-hidden />
                          {words[lang].place}
                        </span>
                      </span>
                      <span className="mt-4 flex items-center gap-2 font-semibold text-green-deep">
                        {text.see}
                        <ArrowRight className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section>
              <h2 className="h-section">{text.none.title}</h2>
              <p className="mb-6 mt-2 text-lead text-ink-2">{text.none.text}</p>
              <OtherWays message={text.sayAbout} quiet />
            </section>
          )}
          {upcoming.length ? (
            <section className="mt-12">
              <h2 className="h-card">{text.upcoming}</h2>
              <ul className="mt-3">
                {upcoming.map((title) => (
                  <li key={title.en} className="border-t border-line py-3 text-ink-2">
                    {title[lang]}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        {jobs.length ? (
          <div className="border-t border-line pt-10 lg:self-start lg:rounded-3xl lg:border-0 lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line">
            <ApplyForm jobs={jobs} takes={takes} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import { ArrowDown, ArrowLeft, Check, Clock, MapPin, MessagesSquare, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { OpenJob } from '@/lib/jobs';
import ApplyForm from './ApplyForm';
import { CAREERS_TEXTS } from './texts';

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <Icon className="mt-[0.15em] h-5 w-5 shrink-0 text-green" aria-hidden />
      <span>{children}</span>
    </li>
  );
}

export default function JobPage({ job, jobs, takes }: { job: OpenJob; jobs: OpenJob[]; takes: boolean }) {
  const { lang } = useLanguage();
  const text = CAREERS_TEXTS[lang];
  const words = job.words[lang];
  return (
    <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 pb-20 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-16 lg:pb-32 lg:pt-10">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Link href="/careers" className="inline-flex min-h-11 items-center gap-2 font-semibold text-green-deep underline-offset-4 hover:underline">
          <ArrowLeft className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden />
          {text.all}
        </Link>
        <h1 className="h-hero mt-3">{words.title}</h1>
        <p className="mt-3 max-w-read text-lead text-ink-2">{words.short}</p>
        <ul className="mt-6 grid gap-3">
          <Fact icon={Clock}>{words.hours}</Fact>
          <Fact icon={MapPin}>{words.place}</Fact>
          <Fact icon={MessagesSquare}>{words.pay}</Fact>
        </ul>
        <h2 className="h-card mt-8">{text.know}</h2>
        <ul className="mt-3 grid gap-3">
          {words.points.map((point) => (
            <Fact key={point} icon={Check}>
              {point}
            </Fact>
          ))}
        </ul>
        {takes ? (
          <a href="#apply" className="btn btn-green mt-8 w-full lg:hidden">
            {text.apply}
            <ArrowDown className="h-5 w-5 shrink-0" aria-hidden />
          </a>
        ) : null}
      </div>
      <div id="apply" className="scroll-mt-20 border-t border-line pt-10 lg:self-start lg:rounded-3xl lg:border-0 lg:p-10 lg:shadow-card lg:ring-1 lg:ring-line">
        <ApplyForm key={job.slug} jobs={jobs} role={job.slug} takes={takes} />
      </div>
    </div>
  );
}

"use client";

import { AtSign, BriefcaseBusiness, CircleCheck, GraduationCap, House, Link2, Loader2, MessageCircleWarning, MessageSquareText, Phone, Send, Star, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { focusFirstProblem, RobotField } from '@/components/forms/fields';
import { useDraft } from '@/components/forms/requests';
import { useLanguage } from '@/context/LanguageContext';
import { kindOfFile } from '@/lib/careers/files';
import { checkApplication, EDUCATION, LONGEST, MAX_CV_BYTES, type ApplicationDraft, type Problem } from '@/lib/careers/rules';
import type { OpenJob } from '@/lib/jobs';
import { ChoiceField, CvField, LongField, OtherWays, TextField } from './parts';
import { smallerPhoto } from './photo';
import { makeSender } from './send';
import { CAREERS_TEXTS } from './texts';

const EMPTY: ApplicationDraft = { name: '', phone: '', telegram: '', email: '', area: '', role: '', education: '', experience: '', why: '', links: '' };

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-line pt-6">
      <legend className="sr-only">{title}</legend>
      <h3 aria-hidden className="h-card mb-5">
        {title}
      </h3>
      <div className="grid gap-5">{children}</div>
    </fieldset>
  );
}

type Props = { jobs: OpenJob[]; /** The job of this page. It is chosen already. */ role?: string; /** false: there is no storage, so nothing can be received. */ takes: boolean };

export default function ApplyForm({ jobs, role, takes }: Props) {
  const { lang } = useLanguage();
  const words = CAREERS_TEXTS[lang];
  const text = words.form;
  const form = useRef<HTMLFormElement>(null);
  const news = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const since = useRef(0);
  const send = useRef<ReturnType<typeof makeSender> | null>(null);
  const pick = useRef(0);

  const { draft, change, forget } = useDraft('job', EMPTY);
  const [chosen, setChosen] = useState(role ?? (jobs.length === 1 ? jobs[0].slug : ''));
  const [cv, setCv] = useState<{ file: File; smaller: boolean } | null>(null);
  const [cvProblem, setCvProblem] = useState<Problem | null>(null);
  const [tried, setTried] = useState(false);
  const [refused, setRefused] = useState<Problem[]>([]);
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'failed' | 'closed' | 'saved'>(takes ? 'idle' : 'closed');
  const [percent, setPercent] = useState<number | null>(null);

  useEffect(() => {
    since.current = Date.now();
  }, []);

  // What happened comes into view, and a screen reader reads it.
  useEffect(() => {
    if (state !== 'saved' && state !== 'failed' && !(state === 'closed' && takes)) return;
    news.current?.focus({ preventScroll: true });
    news.current?.scrollIntoView({ block: state === 'saved' ? 'start' : 'center' });
  }, [state, takes]);

  const jobTitle = jobs.find((job) => job.slug === chosen)?.words[lang].title;
  const message = jobTitle ? words.say.replace('{job}', jobTitle) : words.sayAbout;

  if (state === 'saved')
    return (
      <div ref={news} tabIndex={-1} className="scroll-mt-28 outline-none">
        <div role="status">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-green-soft text-green">
            <CircleCheck className="h-8 w-8" aria-hidden />
          </span>
          <h2 className="h-section mt-4">{words.received.title}</h2>
          <p className="mt-2 max-w-read text-lead text-ink-2">{words.received.text}</p>
          <p className="mt-3 max-w-read text-ink-2">{words.received.email}</p>
        </div>
        <Link href="/" className="btn btn-line mt-6">
          {words.received.home}
        </Link>
      </div>
    );

  if (state === 'closed')
    return (
      <div ref={news} tabIndex={-1} className="scroll-mt-28 outline-none">
        <div role="status">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gold-soft text-gold-ink">
            <MessageCircleWarning className="h-8 w-8" aria-hidden />
          </span>
          <h2 className="h-section mt-4">{words.closed.title}</h2>
          <p className="mb-6 mt-2 max-w-read text-lead text-ink-2">{words.closed.text}</p>
        </div>
        <OtherWays message={message} />
      </div>
    );

  const typed = { ...draft, role: chosen };
  const found = tried ? checkApplication(typed).problems : [];
  const wrong = (field: Problem) => (found.includes(field) || refused.includes(field) ? words.errors[field] : undefined);
  const cvWrong = cvProblem ?? (tried && !cv ? 'cv' : null);

  const set = (field: keyof ApplicationDraft) => (value: string) => {
    change({ [field]: value } as Partial<ApplicationDraft>);
    setRefused((now) => now.filter((one) => one !== field));
  };

  const choose = async (picked: File) => {
    // Somebody can choose a second file while the first is still being looked at.
    const mine = ++pick.current;
    const file = await smallerPhoto(picked);
    const problem: Problem | null = file.size > MAX_CV_BYTES ? 'cvBig' : await file.arrayBuffer().then((all) => (kindOfFile(new Uint8Array(all)) ? null : 'cvType'), () => 'cvType' as const);
    if (mine !== pick.current) return;
    setCv(problem ? null : { file, smaller: file !== picked });
    setCvProblem(problem);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    setTried(true);
    if (checkApplication(typed).problems.length || !cv) {
      focusFirstProblem(form.current);
      return;
    }
    busy.current = true;
    setRefused([]);
    setCvProblem(null);
    setState('sending');
    send.current ??= makeSender();
    const outcome = await send.current(typed, cv.file, { website, spent: Date.now() - since.current }, setPercent);
    busy.current = false;
    if (outcome.state === 'saved') forget();
    if (outcome.state !== 'wrong') return setState(outcome.state);
    setState('idle');
    setRefused(outcome.problems);
    setCvProblem(outcome.problems.find((problem) => problem.startsWith('cv')) ?? null);
    focusFirstProblem(form.current);
  };

  const sending = state === 'sending';

  return (
    <form ref={form} onSubmit={submit} noValidate aria-labelledby="job-form-title">
      <h2 id="job-form-title" className="h-section">
        {text.title}
      </h2>
      <p className="mb-7 mt-2 max-w-read text-ink-2">{text.lead}</p>

      {/* While it is on its way nothing can be changed, so what arrives is what stands here. */}
      <div inert={sending} className={`grid gap-8 transition-opacity ${sending ? 'opacity-60' : ''}`}>
        <Part title={text.you}>
          <TextField id="job-name" label={text.name} icon={UserRound} autoComplete="name" maxLength={LONGEST.name} value={draft.name} onChange={set('name')} error={wrong('name')} />
          <TextField id="job-phone" label={text.phone} icon={Phone} type="tel" inputMode="tel" autoComplete="tel" ltr placeholder="+251 9.. ... ..." maxLength={LONGEST.phone} value={draft.phone} onChange={set('phone')} error={wrong('phone')} />
          <TextField id="job-telegram" label={text.telegram} icon={Send} optional ltr autoCapitalize="none" autoComplete="off" placeholder="@" maxLength={LONGEST.telegram} value={draft.telegram} onChange={set('telegram')} error={wrong('telegram')} />
          <TextField id="job-email" label={text.email} under={text.emailUse} icon={AtSign} type="email" inputMode="email" autoComplete="email" ltr maxLength={LONGEST.email} value={draft.email} onChange={set('email')} error={wrong('email')} />
          <TextField id="job-area" label={text.area} hint={text.areaHint} icon={House} maxLength={LONGEST.area} value={draft.area} onChange={set('area')} error={wrong('area')} />
        </Part>

        <Part title={text.work}>
          <ChoiceField
            id="job-role"
            label={text.role}
            icon={BriefcaseBusiness}
            empty={text.choose}
            options={jobs.map((job) => ({ value: job.slug, name: job.words[lang].title }))}
            value={chosen}
            onChange={(slug) => {
              setChosen(slug);
              setRefused((now) => now.filter((one) => one !== 'role'));
            }}
            error={wrong('role')}
          />
          <ChoiceField id="job-education" label={text.education} icon={GraduationCap} empty={text.choose} options={EDUCATION.map((level) => ({ value: level, name: text.levels[level] }))} value={draft.education} onChange={set('education')} error={wrong('education')} />
          <LongField id="job-experience" label={text.experience} hint={text.experienceHint} icon={Star} optional rows={3} maxLength={LONGEST.experience} value={draft.experience} onChange={set('experience')} error={wrong('experience')} />
          <LongField id="job-why" label={text.why} hint={text.whyHint} icon={MessageSquareText} rows={4} maxLength={LONGEST.why} value={draft.why} onChange={set('why')} error={wrong('why')} />
        </Part>

        <Part title={text.papers}>
          <CvField file={cv?.file ?? null} smaller={!!cv?.smaller} error={cvWrong ? words.errors[cvWrong] : undefined} onPick={choose} />
          <LongField id="job-links" label={text.links} hint={text.linksHint} icon={Link2} optional ltr rows={2} maxLength={LONGEST.links} value={draft.links} onChange={set('links')} error={wrong('links')} />
        </Part>
        <RobotField value={website} onChange={setWebsite} />
      </div>

      {state === 'failed' ? (
        <div ref={news} tabIndex={-1} className="mt-8 rounded-2xl bg-gold-soft p-5 outline-none">
          <div role="alert">
            <p className="h-card">{words.failed.title}</p>
            <p className="mb-4 mt-1 text-ink-2">{words.failed.text}</p>
          </div>
          <OtherWays message={message} quiet />
        </div>
      ) : null}

      <div className="mt-8">
        <button type="submit" aria-disabled={sending} className={`btn btn-green w-full ${sending ? 'cursor-default opacity-80' : ''}`}>
          {sending ? <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden /> : null}
          {sending ? (percent === null ? text.sending : text.sendingCv.replace('{n}', String(percent))) : state === 'failed' ? words.failed.again : text.send}
        </button>
        {/* Said once by a screen reader, not at every percent. */}
        <p role="status" className="sr-only">
          {sending ? text.sending : ''}
        </p>
        <p className="mt-3 max-w-read text-small text-ink-2">
          {text.use}{' '}
          <Link href="/privacy" className="py-3 font-semibold text-green-deep underline underline-offset-4">
            {text.useMore}
          </Link>
        </p>
      </div>
    </form>
  );
}

"use client";

import { CircleAlert, Minus, Plus, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { MAX_NAME_LENGTH, MAX_PEOPLE } from '@/lib/booking';

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[15px] font-medium leading-snug text-red">
      <CircleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden />
      {children}
    </p>
  );
}

export function Label({ htmlFor, icon: Icon, children }: { htmlFor?: string; icon?: LucideIcon; children: ReactNode }) {
  const inside = (
    <span className="flex items-center gap-2">
      {Icon ? <Icon className="h-5 w-5 shrink-0 text-green" aria-hidden /> : null}
      {children}
    </span>
  );
  return htmlFor ? (
    <label htmlFor={htmlFor} className="label">
      {inside}
    </label>
  ) : (
    <span className="label">{inside}</span>
  );
}

type InputProps = { id: string; label: string; icon: LucideIcon; value: string; onChange: (value: string) => void; error?: string };

export function NameField({ id, label, icon, value, onChange, error }: InputProps) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} icon={icon}>
        {label}
      </Label>
      <input id={id} type="text" autoComplete="name" maxLength={MAX_NAME_LENGTH} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className="field" />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function PhoneField({ id, label, icon, value, onChange, error }: InputProps) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} icon={icon}>
        {label}
      </Label>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        maxLength={40}
        placeholder="+251 9.. ... ..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field placeholder:text-muted rtl:text-right"
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function DayField({ id, label, icon, value, min, max, onChange, error }: InputProps & { min: string; max?: string }) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} icon={icon}>
        {label}
      </Label>
      <input id={id} type="date" min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className="field min-w-0 appearance-none text-start" />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

const round = 'grid h-13 w-13 shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong bg-white text-green transition-colors hover:border-green disabled:text-line-strong disabled:hover:border-line-strong';

/** Minus, number, plus: no keyboard needed for a small number. 0 means the box is empty. */
export function PeopleField({ id, label, icon, value, onChange, error }: Omit<InputProps, 'value' | 'onChange'> & { value: number; onChange: (value: number) => void }) {
  const { t } = useLanguage();
  return (
    <div className="min-w-0">
      <Label htmlFor={id} icon={icon}>
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label={t.flights.fewer} className={round}>
          <Minus className="h-5 w-5" aria-hidden />
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={value || ''}
          onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, '').slice(0, 2)))}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="field !w-16 !px-0 text-center text-xl font-bold"
        />
        <button type="button" onClick={() => onChange(Math.min(MAX_PEOPLE, value + 1))} disabled={value >= MAX_PEOPLE} aria-label={t.flights.more} className={round}>
          <Plus className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Only robots find and fill in this field. */
export function RobotField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="hidden" aria-hidden>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

/** The one main button of a form, and one line on how the details are used. */
export function SendButton({ children, busy }: { children: ReactNode; busy: boolean }) {
  const { t } = useLanguage();
  return (
    <div>
      <button type="submit" disabled={busy} className="btn btn-green w-full disabled:opacity-70">
        <WhatsAppIcon className="h-6 w-6 shrink-0" />
        {children}
      </button>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
        {t.form.saves}{' '}
        <Link href="/privacy" className="whitespace-nowrap font-semibold text-green-deep underline underline-offset-4">
          {t.form.savesMore}
        </Link>
      </p>
    </div>
  );
}

/** After a press with something missing: put the cursor in the first wrong field. */
export function focusFirstProblem(form: HTMLFormElement | null) {
  window.requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus());
}

"use client";

import { ChevronDown, FileText, Paperclip, Phone, type LucideIcon } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { FieldError } from '@/components/forms/FieldError';
import { WhatsAppIcon } from '@/components/layout/WhatsAppIcon';
import { useLanguage } from '@/context/LanguageContext';
import { PHONE_DISPLAY, telHref, whatsappUrl } from '@/lib/site';
import { CAREERS_TEXTS } from './texts';

/** The two other ways to reach the office. */
export function OtherWays({ message, quiet = false }: { message: string; quiet?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className={`btn ${quiet ? 'btn-line' : 'btn-green'}`}>
        <WhatsAppIcon className={`h-6 w-6 shrink-0 ${quiet ? 'text-green' : ''}`} />
        {t.contact.whatsapp}
      </a>
      <a href={telHref} className="btn btn-line">
        <Phone className="h-5 w-5 shrink-0 text-green" aria-hidden />
        <span>
          <span className="sr-only">{t.contact.call} </span>
          <span dir="ltr" className="whitespace-nowrap">
            {PHONE_DISPLAY}
          </span>
        </span>
      </a>
    </div>
  );
}

type FieldProps = { id: string; label: string; icon: LucideIcon; optional?: boolean; hint?: string; /** One line below the field. */ under?: string; error?: string };
type FieldAria = { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined; className: string };

/** Label, hint, the field itself and what is wrong with it. */
export function Field({ id, label, icon: Icon, optional, hint, under, error, children }: FieldProps & { children: (aria: FieldAria) => ReactNode }) {
  const text = CAREERS_TEXTS[useLanguage().lang].form;
  const about = [hint ? `${id}-hint` : '', under ? `${id}-under` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="label">
        <span className="flex items-start gap-2">
          <Icon className="mt-[0.2em] h-5 w-5 shrink-0 text-green" aria-hidden />
          <span>
            {label}
            {optional ? <span className="font-normal text-ink-2"> ({text.optional})</span> : null}
          </span>
        </span>
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-1 mb-2 text-small text-ink-2">
          {hint}
        </p>
      ) : null}
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': about || undefined, className: 'field' })}
      {under ? (
        <p id={`${id}-under`} className="mt-2 text-small text-ink-2">
          {under}
        </p>
      ) : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

type TextProps = FieldProps & { value: string; onChange: (value: string) => void; maxLength: number; /** Always written from left to right, such as an email. */ ltr?: boolean } & Pick<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'autoComplete' | 'inputMode' | 'placeholder' | 'autoCapitalize'
  >;

export function TextField({ id, label, icon, optional, hint, under, error, value, onChange, ltr, ...input }: TextProps) {
  return (
    <Field {...{ id, label, icon, optional, hint, under, error }}>
      {(aria) => <input type="text" {...input} {...aria} dir={ltr ? 'ltr' : undefined} spellCheck={ltr ? false : undefined} className={`field placeholder:text-muted ${ltr ? 'rtl:text-right' : ''}`} value={value} onChange={(event) => onChange(event.target.value)} />}
    </Field>
  );
}

export function LongField({ id, label, icon, optional, hint, error, value, onChange, ltr, rows, maxLength }: Omit<TextProps, 'type'> & { rows: number }) {
  return (
    <Field {...{ id, label, icon, optional, hint, error }}>
      {(aria) => <textarea {...aria} rows={rows} maxLength={maxLength} dir={ltr ? 'ltr' : undefined} spellCheck={ltr ? false : undefined} autoCapitalize={ltr ? 'none' : undefined} className={`field block py-3 ${ltr ? 'rtl:text-right' : ''}`} value={value} onChange={(event) => onChange(event.target.value)} />}
    </Field>
  );
}

type ChoiceProps = FieldProps & { value: string; onChange: (value: string) => void; /** Shown while nothing is chosen. */ empty: string; options: readonly { value: string; name: string }[] };

/** The phone's own list to choose from. */
export function ChoiceField({ id, label, icon, hint, error, value, onChange, empty, options }: ChoiceProps) {
  return (
    <Field {...{ id, label, icon, hint, error }}>
      {(aria) => (
        <span className="relative block">
          <select {...aria} className="field cursor-pointer appearance-none !pe-12" value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">{empty}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-5 w-5 -translate-y-1/2 text-green" aria-hidden />
        </span>
      )}
    </Field>
  );
}

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

// No HEIC here: an iPhone then hands over its photos as JPG, which every computer in the office can open.
const TAKES = '.pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png';

export function CvField({ file, smaller, error, onPick }: { file: File | null; smaller: boolean; error?: string; onPick: (file: File) => void }) {
  const text = CAREERS_TEXTS[useLanguage().lang].form;
  return (
    <div>
      <span id="job-cv-label" className="label">
        <span className="flex items-center gap-2">
          <FileText className="h-5 w-5 shrink-0 text-green" aria-hidden />
          {text.cv}
        </span>
      </span>
      <p id="job-cv-hint" className="-mt-1 mb-2 text-small text-ink-2">
        {text.cvHint} {text.noId}
      </p>
      <label
        className={`relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-green ${error ? 'border-red bg-white' : file ? 'border-green bg-green-soft' : 'border-dashed border-field bg-white hover:border-green'}`}
      >
        <input
          id="job-cv"
          type="file"
          accept={TAKES}
          aria-labelledby="job-cv-label job-cv-word"
          aria-describedby={`job-cv-hint${error ? ' job-cv-error' : ''}`}
          aria-invalid={!!error}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            // Emptied, so the same file can be chosen again.
            event.target.value = '';
            if (picked) onPick(picked);
          }}
        />
        <Paperclip className="h-6 w-6 shrink-0 text-green" aria-hidden />
        <span id="job-cv-word" className="min-w-0 flex-1">
          {file ? (
            <>
              <span dir="auto" className="block truncate font-semibold">
                {file.name}
              </span>
              <span className="block text-small text-ink-2">
                <span dir="ltr">{size(file.size)}</span> · <span className="font-semibold text-green-deep underline underline-offset-4">{text.cvOther}</span>
              </span>
            </>
          ) : (
            <span className="font-semibold text-green-deep">{text.cvPick}</span>
          )}
        </span>
      </label>
      {smaller && file && !error ? <p className="mt-1.5 text-small text-ink-2">{text.cvSmaller}</p> : null}
      <FieldError id="job-cv-error">{error}</FieldError>
    </div>
  );
}

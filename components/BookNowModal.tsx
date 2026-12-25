"use client";

import React, { useEffect, useRef, useState } from 'react';
import { X, CheckCircle, AlertCircle, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';
import { openWhatsApp, telHref, PHONE_DISPLAY } from '@/lib/site';
import {
  BOOK_NOW_SERVICES,
  isBookNowService,
  isValidPhone,
  MAX_NAME_LENGTH,
  SERVICE_NAMES_FOR_STAFF,
  type BookNowService
} from '@/lib/booking';

export type { BookNowService };

interface BookNowModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: BookNowService;
}

type SubmitState = 'idle' | 'success' | 'error';

const normalizeService = (value: string): BookNowService => (isBookNowService(value) ? value : 'Flight');

/**
 * Also sends the request to the staff portal, so it is not lost when WhatsApp is never sent.
 * keepalive lets it finish when WhatsApp opens in this same tab. WhatsApp works without it, so a failure stays silent.
 */
function sendToPortal(request: { name: string; phone: string; service: BookNowService; website: string }): void {
  void fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    keepalive: true
  }).catch(() => undefined);
}

const fieldClassName =
  'w-full min-h-12 rounded-2xl border border-white/80 bg-white/70 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 shadow-sm transition focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30';

const labelClassName =
  'mb-2 block text-xs font-label font-bold uppercase tracking-widest text-emerald-800/90';

export default function BookNowModal({ isOpen, onClose, initialService = 'Flight' }: BookNowModalProps) {
  const { t } = useLanguage();
  const text = t.ui.book;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<BookNowService>(initialService);
  const [website, setWebsite] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setService(initialService || 'Flight');
      setSubmitState('idle');
      setErrorMessage('');
    }
  }, [isOpen, initialService]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Stop the page behind the form from scrolling, and put the cursor in the first field.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => nameInputRef.current?.focus(), 150);

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setSubmitState('error');
      setErrorMessage(text.missing);
      return;
    }
    if (!isValidPhone(phone.trim())) {
      setSubmitState('error');
      setErrorMessage(text.invalidPhone);
      return;
    }

    setErrorMessage('');
    sendToPortal({ name: name.trim(), phone: phone.trim(), service, website });

    // The request goes to the Darul Safar WhatsApp number as a ready-to-send message.
    openWhatsApp(
      [
        'Salam Darul Safar, I would like to make a booking.',
        `Service: ${SERVICE_NAMES_FOR_STAFF[service]}`,
        `Name: ${name.trim()}`,
        `Phone: ${phone.trim()}`
      ].join('\n')
    );
    setSubmitState('success');
  };

  const isSuccess = submitState === 'success';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] overflow-y-auto bg-slate-950/60 px-4 py-6 md:py-10 md:backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-now-title"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto my-8 w-full max-w-xl overflow-hidden rounded-[2.75rem] border border-white/70 bg-white/95 shadow-[0_35px_100px_rgba(15,23,42,0.28)] md:my-10 md:bg-white/80 md:backdrop-blur-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-emerald-400/[0.22] blur-3xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-full bg-amber-300/[0.18] blur-3xl"
              aria-hidden
            />

            <div className="relative z-10 p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mb-3 inline-flex rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-emerald-800">
                    Darul Safar
                  </p>
                  <h2
                    id="book-now-title"
                    className="font-serif text-3xl font-black tracking-[-0.04em] text-slate-950 md:text-4xl"
                  >
                    {text.title}
                  </h2>
                  <p className="mt-2 font-body text-sm leading-7 text-slate-600 md:text-base">{text.intro}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/70 text-slate-500 shadow-sm transition hover:bg-white hover:text-slate-950 active:scale-95"
                  aria-label={text.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {isSuccess ? (
                <div className="mt-6 flex flex-col gap-4 rounded-[2rem] border border-emerald-100 bg-emerald-50/70 p-5 shadow-[0_14px_40px_rgba(4,120,87,0.08)] md:p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
                    <p className="font-body leading-relaxed text-emerald-950">
                      {text.success.replace('{name}', name.trim())}
                    </p>
                  </div>
                  <a
                    href={telHref}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[1.25rem] border border-emerald-200 bg-white px-6 py-3 text-center font-headline font-bold text-emerald-900 transition hover:bg-emerald-50 active:scale-95"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden />
                    <span>
                      {text.callFallback} <span dir="ltr" className="whitespace-nowrap">{PHONE_DISPLAY}</span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-12 w-full rounded-[1.25rem] bg-slate-950 px-6 py-3 font-headline font-bold text-white transition hover:bg-emerald-800 active:scale-95"
                  >
                    {text.close}
                  </button>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
                  <div>
                    <label htmlFor="lead-name" className={labelClassName}>
                      {text.name} <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="lead-name"
                      type="text"
                      autoComplete="name"
                      maxLength={MAX_NAME_LENGTH}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={text.namePlaceholder}
                      className={fieldClassName}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className={labelClassName}>
                      {text.phone} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="+251 9.. ... ..."
                      aria-label={text.phonePlaceholder}
                      className={fieldClassName}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-service" className={labelClassName}>
                      {text.service}
                    </label>
                    <select
                      id="lead-service"
                      value={service}
                      onChange={(event) => setService(normalizeService(event.target.value))}
                      className={fieldClassName}
                    >
                      {BOOK_NOW_SERVICES.map((option) => (
                        <option key={option} value={option}>
                          {text.services[option]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Only robots find and fill in this field. */}
                  <div className="hidden" aria-hidden>
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  {submitState === 'error' && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50/80 p-3 font-body text-sm text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[1.35rem] bg-slate-950 px-6 py-3.5 font-headline font-black text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] transition hover:bg-emerald-800 active:scale-95"
                  >
                    {text.send}
                  </button>
                  <p className="text-center font-body text-sm leading-6 text-slate-600">{text.saved}</p>
                  <a
                    href={telHref}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[1.35rem] border border-white/80 bg-white/70 px-6 py-3 font-headline text-sm font-bold text-slate-800 shadow-sm transition hover:bg-white active:scale-95"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden />
                    <span>
                      {text.orCall} <span dir="ltr" className="whitespace-nowrap">{PHONE_DISPLAY}</span>
                    </span>
                  </a>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { FileText, MoonStar, Phone, Plane, UserRound, type LucideIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { BOOK_NOW_SERVICES, cleanText, isValidPhone, SERVICE_NAMES_FOR_STAFF, type BookNowService } from '@/lib/booking';
import { PHONE_DISPLAY, telHref } from '@/lib/site';
import { focusFirstProblem, NameField, PhoneField, RobotField, SendButton } from './forms/fields';
import { useDraft, useSending } from './forms/requests';
import { SentPanel } from './forms/SentPanel';
import { Sheet } from './forms/Sheet';

const ICONS: Record<BookNowService, LucideIcon> = { Flight: Plane, Visa: FileText, Pilgrimage: MoonStar };
const ORDER: BookNowService[] = [...BOOK_NOW_SERVICES].sort((a, b) => ['Flight', 'Visa', 'Pilgrimage'].indexOf(a) - ['Flight', 'Visa', 'Pilgrimage'].indexOf(b));

type BookDraft = { name: string; phone: string; service: BookNowService };
const EMPTY: BookDraft = { name: '', phone: '', service: 'Flight' };

type BookNowModalProps = { isOpen: boolean; onClose: () => void; initialService?: BookNowService };

export default function BookNowModal({ isOpen, onClose, initialService }: BookNowModalProps) {
  return isOpen ? <OpenForm onClose={onClose} initialService={initialService} /> : null;
}

function OpenForm({ onClose, initialService }: Omit<BookNowModalProps, 'isOpen'>) {
  const { t } = useLanguage();
  const text = t.book;
  const form = useRef<HTMLFormElement>(null);
  const { draft, change, forget, clear } = useDraft<BookDraft>('book', EMPTY);
  const { state, message, send, retry, reset } = useSending('book', forget);
  const [tried, setTried] = useState(false);
  const [website, setWebsite] = useState('');

  // The button that opened the window knows the service; what was typed before stays.
  useEffect(() => {
    if (initialService) change({ service: initialService });
  }, [initialService, change]);

  const close = useCallback(() => {
    // Next time it opens with an empty form, not with the old answer.
    if (state === 'saved') {
      clear();
      reset();
    }
    onClose();
  }, [state, clear, reset, onClose]);

  // With a mouse the cursor goes to the name. On a phone the keyboard would cover the form.
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) document.getElementById('book-name')?.focus();
  }, []);

  // The privacy link leads to another page: the window goes away, and what was typed is still there when it opens again.
  const path = usePathname();
  const openedOn = useRef(path);
  useEffect(() => {
    if (path !== openedOn.current) onClose();
  }, [path, onClose]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = cleanText(draft.name);
    const phone = cleanText(draft.phone);
    if (!name || !isValidPhone(phone)) {
      setTried(true);
      focusFirstProblem(form.current);
      return;
    }
    setTried(false);
    send({ name, phone, service: draft.service, website }, [t.say.book, `Service: ${SERVICE_NAMES_FOR_STAFF[draft.service]}`, `Name: ${name}`, `Phone: ${phone}`].join('\n'));
  };

  return (
    <Sheet title={text.title} onClose={close}>
      <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-1 sm:px-6">
        {state !== 'idle' ? (
          <SentPanel
            state={state}
            message={message}
            onRetry={retry}
            onChange={() => {
              if (state === 'saved') clear();
              reset();
            }}
          />
        ) : (
          <form ref={form} onSubmit={submit} noValidate className="grid gap-5">
            <p className="text-ink-2">{text.intro}</p>
            <fieldset>
              <legend className="label">{text.service}</legend>
              <div className="grid grid-cols-3 gap-2">
                {ORDER.map((service) => {
                  const Icon = ICONS[service];
                  const on = draft.service === service;
                  return (
                    <label
                      key={service}
                      className={`flex min-h-22 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] px-1 py-2.5 text-center text-[15px] font-semibold leading-tight transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-green ${on ? 'border-green bg-green-soft text-green-deep' : 'border-line-strong hover:border-green'}`}
                    >
                      <input type="radio" name="service" value={service} className="sr-only" checked={on} onChange={() => change({ service })} />
                      <Icon className="h-6 w-6 shrink-0 text-green" aria-hidden />
                      <span className="max-w-full">{text.services[service]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <NameField id="book-name" label={t.form.name} icon={UserRound} value={draft.name} onChange={(name) => change({ name })} error={tried && !cleanText(draft.name) ? t.form.nameMissing : undefined} />
            <PhoneField id="book-phone" label={t.form.phone} icon={Phone} value={draft.phone} onChange={(phone) => change({ phone })} error={tried && !isValidPhone(cleanText(draft.phone)) ? t.form.phoneWrong : undefined} />
            <RobotField value={website} onChange={setWebsite} />
            <SendButton busy={false}>{text.send}</SendButton>
            <a href={telHref} className="-mt-2 inline-flex min-h-11 items-center justify-center gap-2 font-semibold text-green-deep">
              <Phone className="h-5 w-5" aria-hidden />
              {t.contact.orCall}{' '}
              <span dir="ltr" className="whitespace-nowrap underline underline-offset-4">
                {PHONE_DISPLAY}
              </span>
            </a>
          </form>
        )}
      </div>
    </Sheet>
  );
}

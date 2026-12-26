"use client";

import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import styles from './sheet.module.css';

/** The browser's own dialog: it keeps the keyboard inside, closes with Escape and lies over everything. */
export function Sheet({ title, tall = false, onClose, children }: { title: string; tall?: boolean; onClose: () => void; children: ReactNode }) {
  const { t } = useLanguage();
  const box = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    const before = document.activeElement;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else dialog.setAttribute('open', '');
    // Not on the close button, where the browser puts it. A form that wants the cursor takes it after this.
    dialog.focus();
    // The page behind stays where it is.
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
      // Back to the button that opened it, unless the page has already put the cursor somewhere.
      window.requestAnimationFrame(() => {
        const now = document.activeElement;
        if ((!now || now === document.body) && before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
      });
    };
  }, []);

  return (
    <dialog
      ref={box}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`${styles.sheet} outline-none ${tall ? styles.tall : ''}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === box.current) onClose();
      }}
    >
      <div className="flex h-full max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-4 sm:px-6 sm:pt-5">
          <h2 id={titleId} className="h-section">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label={t.form.close} className="-me-2 grid h-12 w-12 shrink-0 place-items-center rounded-full hover:bg-sunk">
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

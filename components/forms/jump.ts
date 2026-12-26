"use client";

import { useEffect, useRef } from 'react';
import { ASK_EVENT } from '@/lib/site';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Brings a question right under the top bar (the room for the bar is `scroll-padding-top` in globals.css), so its answers are on the screen too.
 * On a computer nothing moves when the question can be seen already.
 */
export function show(question: Element | null) {
  if (!question) return;
  const { top, bottom } = question.getBoundingClientRect();
  if (window.innerWidth >= 1024 && top >= 80 && bottom <= window.innerHeight) return;
  question.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
}

/** Shows the question of a field, puts the cursor there, and lights it up twice, so the eye finds it. */
export function ask(field: HTMLElement | null) {
  if (!field) return;
  show(field.closest('[data-question]') ?? field);
  // In the same moment as the press: a phone opens its keyboard only then.
  field.focus({ preventScroll: true });
  const ring = (size: number, strength: number) => ({ boxShadow: `0 0 0 ${size}px rgb(4 120 87 / ${strength})` });
  if (!calm()) field.animate?.([ring(0, 0.55), ring(12, 0)], { duration: 700, delay: 350, iterations: 2, easing: 'ease-out' });
}

/** The main button of the page, the bar at the thumb, and the drawing at the top all ask the form to go to its first open question. */
export function useAsk(answer: () => void) {
  const latest = useRef(answer);
  latest.current = answer;
  useEffect(() => {
    const go = () => latest.current();
    window.addEventListener(ASK_EVENT, go);
    return () => window.removeEventListener(ASK_EVENT, go);
  }, []);
}

import { useEffect, useState, type RefObject } from 'react';

/** Under the menu of a phone or tablet (4rem) lies the slim pass (3.25rem); see .slim in boarding-pass.module.css. */
const TOP = 64, BOTTOM = 120;

/**
 * Says when the slim pass is shown: the big pass has gone under the menu, and the button of the form has not come up to it yet.
 * It steps aside for the field that has the cursor (with its name and its error) and for every error message, and when the keyboard leaves very little room.
 */
export function useFollow(pass: RefObject<HTMLElement | null>, id: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const form = document.getElementById(id);
    if (!form) return;
    const under = (part: Element) => {
      const { top, bottom, height } = part.getBoundingClientRect();
      return height > 0 && top < BOTTOM && bottom > TOP;
    };
    let raf = 0;
    const look = () => {
      raf = 0;
      const button = form.querySelector('[type=submit]');
      const near = pass.current && button && pass.current.getBoundingClientRect().bottom <= TOP && button.getBoundingClientRect().top >= BOTTOM + 8;
      if (!near || (window.visualViewport?.height ?? window.innerHeight) < 280) return setOn(false);
      const field = document.activeElement;
      const busy = field && field !== form && form.contains(field) ? [field, ...((field as HTMLInputElement).labels ?? [])] : [];
      setOn(![...busy, ...form.querySelectorAll('[id$="-error"]')].some(under));
    };
    const soon = () => { raf ||= requestAnimationFrame(look); };
    const off = new AbortController(), listen = { signal: off.signal, passive: true };
    addEventListener('scroll', soon, listen);
    addEventListener('resize', soon, listen);
    document.addEventListener('focusin', soon, listen);
    document.addEventListener('focusout', soon, listen);
    window.visualViewport?.addEventListener('resize', soon, listen);
    // The form grows with an error, and gives way to the answer after sending.
    const size = new ResizeObserver(soon);
    size.observe(form);
    soon();
    return () => { off.abort(); size.disconnect(); cancelAnimationFrame(raf); };
  }, [pass, id]);
  return on;
}

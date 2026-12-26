'use client';

import { Plane } from 'lucide-react';
import { requestBookNow } from '@/lib/site';

export default function BookNowButton() {
  return (
    <button
      type="button"
      onClick={() => requestBookNow('Flight')}
      className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-700 px-6 text-lg font-bold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    >
      <Plane className="h-5 w-5 shrink-0" aria-hidden />
      Book now
    </button>
  );
}

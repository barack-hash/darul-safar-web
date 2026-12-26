'use client';

import { Plane } from 'lucide-react';
import { requestBookNow } from '@/lib/site';

export default function BookNowButton() {
  return (
    <button type="button" onClick={() => requestBookNow('Flight')} className="btn btn-gold w-full !min-h-14 text-lg">
      <Plane className="h-6 w-6 shrink-0" aria-hidden />
      Book now
    </button>
  );
}

"use client";

import { lazy, Suspense } from 'react';

// Every page brings along the parts for "not found" and "did not open". So they stay tiny here, and the screens are fetched when needed.
const Lost = lazy(() => import('./LostScreen'));

export function LostPage() {
  return (
    <Suspense>
      <Lost />
    </Suspense>
  );
}

import type { Metadata } from 'next';
import { LostPage } from '@/components/status/late';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return <LostPage />;
}

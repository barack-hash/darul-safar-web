import type { Metadata } from 'next';
import PrivacyPage from '@/components/PrivacyPage';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What we save when you use this website, why, who sees it, and how to ask us to delete it.',
};

export default function PrivacyRoutePage() {
  return <PrivacyPage />;
}

import type { Metadata } from 'next';
import CareersPage from '@/components/careers/CareersPage';
import { applicationStore } from '@/lib/careers/store';
import { linkPicture, openJobs, upcomingTitles } from '@/lib/jobs';

const title = 'Careers';
const description = 'Work with Darul Safar, a travel office in Addis Ababa. See our open jobs and apply from your phone.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/careers' },
  openGraph: { type: 'website', siteName: 'Darul Safar', url: '/careers', title: 'Work with Darul Safar', description, images: [{ url: linkPicture(), width: 1200, height: 630, alt: 'Work with Darul Safar' }] },
  twitter: { card: 'summary_large_image' },
};

export default function CareersRoutePage() {
  return <CareersPage jobs={openJobs()} upcoming={upcomingTitles()} takes={applicationStore() !== null} />;
}

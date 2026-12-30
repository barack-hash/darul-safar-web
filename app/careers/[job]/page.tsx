import type { Metadata } from 'next';
import JobGone from '@/components/careers/JobGone';
import JobPage from '@/components/careers/JobPage';
import { applicationStore } from '@/lib/careers/store';
import { linkPicture, openJob, openJobs } from '@/lib/jobs';

type Props = { params: Promise<{ job: string }> };

export const generateStaticParams = () => openJobs().map(({ slug }) => ({ job: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = openJob((await params).job);
  if (!job) return { title: 'This job is not open now', robots: { index: false } };
  const { title, short, hours } = job.words.en;
  const description = `${short} ${hours}. Apply from your phone.`;
  const path = `/careers/${job.slug}`;
  return {
    title: `${title}, job in Addis Ababa`,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: 'Darul Safar', url: path, title: `Job: ${title} at Darul Safar`, description, images: [{ url: linkPicture(job.slug), width: 1200, height: 630, alt: `${title}, Darul Safar` }] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function JobRoutePage({ params }: Props) {
  const job = openJob((await params).job);
  return job ? <JobPage job={job} jobs={openJobs()} takes={applicationStore() !== null} /> : <JobGone />;
}

import { openJobs } from '@/lib/jobs';

// The staff portal reads this once a day. A job that is not in it is closed, and its applications are deleted 6 months later.
export const dynamic = 'force-static';

export function GET() {
  return Response.json({ jobs: openJobs().map(({ slug, words }) => ({ slug, title: words.en.title })) }, { headers: { 'X-Robots-Tag': 'noindex' } });
}

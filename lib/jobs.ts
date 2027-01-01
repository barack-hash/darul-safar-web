import 'server-only';
import type { Lang } from '@/context/translations/types';

// All jobs of the Careers page. This is the only file to change for a job.
//
// - Add a job:    copy one block, give it a new `slug` (its web address: /careers/<slug>) and write the words in the four languages.
// - Close a job:  status: 'closed'. Its link then shows a friendly "not open now" page.
// - Hide a job:   status: 'hidden'. Same as closed.
// - Coming later: status: 'upcoming'. Shown under "Upcoming roles", but only when SHOW_UPCOMING is true.
// - Link picture: `picture`, 1200 x 630, in public/careers. Without it the general one is used. A changed picture needs a new file name.
//
// Never write pay here: it is discussed in person. Nothing of a closed, hidden or upcoming job reaches the visitor:
// this file is read only on the server, and the pages get only what they may show.

/** Shows the list "Upcoming roles" on /careers. */
const SHOW_UPCOMING = false;

export type JobWords = {
  title: string;
  /** One sentence. Also the text under a shared link (English). */
  short: string;
  hours: string;
  place: string;
  /** Good to know, one line each. */
  points: string[];
  pay: string;
};

type Job = {
  slug: string;
  status: 'open' | 'closed' | 'hidden' | 'upcoming';
  picture?: string;
  /** An upcoming job needs only a title. */
  words: Record<Lang, JobWords> | Record<Lang, Pick<JobWords, 'title'>>;
};

const JOBS: Job[] = [
  {
    slug: 'ticket-agent',
    status: 'open',
    picture: '/careers/ticket-agent-1.png',
    words: {
      en: {
        title: 'Ticket Agent',
        short: 'Help our customers with their air tickets, in our office in Addis Ababa.',
        hours: 'Full time',
        place: 'In our office at Torhailoch, in front of Amoudi Plaza, Addis Ababa',
        points: ['Last day to apply: Friday 8 January 2027', 'You speak Amharic, plus English, Afaan Oromo or both', 'We train you', 'You do not need experience', 'Recent graduates are welcome', 'No cold calling'],
        pay: 'We talk about pay in person',
      },
      am: {
        title: 'የአየር ትኬት ሰራተኛ',
        short: 'አዲስ አበባ በሚገኘው ቢሯችን ደንበኞቻችንን በአየር ትኬት ይርዱ።',
        hours: 'ሙሉ ጊዜ',
        place: 'ጦር ኃይሎች፣ ከአሙዲ ፕላዛ ፊት ለፊት ባለው ቢሯችን፣ አዲስ አበባ',
        points: ['የማመልከቻ የመጨረሻ ቀን፦ ዓርብ ታኅሣሥ 30 ቀን 2019 ዓ.ም. (ጃንዋሪ 8, 2027)', 'ከአማርኛ በተጨማሪ እንግሊዝኛ፣ አፋን ኦሮሞ ወይም ሁለቱንም ይናገራሉ', 'ስልጠና እንሰጣለን', 'የስራ ልምድ አያስፈልግም', 'አዲስ ተመራቂዎች ማመልከት ይችላሉ', 'ለማያውቋቸው ሰዎች እየደወሉ መሸጥ የለም'],
        pay: 'ስለ ደመወዝ በአካል እንነጋገራለን',
      },
      om: {
        title: 'Hojjetaa tikeettii balalii',
        short: 'Waajjira keenya Finfinnee keessatti maamiltoota keenya tikeettii balalii irratti gargaaraa.',
        hours: 'Yeroo guutuu',
        place: 'Waajjira keenya Torhailoch, fuuldura Amoudi Plaza, Finfinnee',
        points: ['Guyyaa dhumaa iyyannoo: Jimaata, Amajjii 8, 2027', 'Afaan Amaaraa, akkasumas Ingiliffa, Afaan Oromoo yookaan lamaanuu ni dubbattu', 'Leenjii ni kennina', 'Muuxannoon hojii hin barbaachisu', 'Eebbifamtoonni haaraan iyyachuu danda’u', 'Namoota hin beekneef bilbilanii gurguruun hin jiru'],
        pay: 'Waa’ee mindaa qaamaan haasofna',
      },
      ar: {
        title: 'موظف/ة تذاكر طيران',
        short: 'ساعد عملاءنا في تذاكر الطيران، في مكتبنا في أديس أبابا.',
        hours: 'دوام كامل',
        place: 'في مكتبنا في تور هايلوتش، أمام العمودي بلازا، أديس أبابا',
        points: ['آخر يوم للتقديم: الجمعة 8 يناير 2027', 'تتحدث الأمهرية، مع الإنجليزية أو الأورومو أو كلتيهما', 'نحن ندرّبك', 'لا تحتاج إلى خبرة', 'نرحب بالخريجين الجدد', 'لا مكالمات بيع لأشخاص لا تعرفهم'],
        pay: 'نتحدث عن الراتب وجهًا لوجه',
      },
    },
  },
  {
    slug: 'front-desk-clerk',
    status: 'upcoming',
    words: { en: { title: 'Front Desk Clerk' }, am: { title: 'የእንግዳ መቀበያ ሰራተኛ' }, om: { title: 'Hojjetaa simannaa' }, ar: { title: 'موظف/ة استقبال' } },
  },
  {
    slug: 'software-engineer',
    status: 'upcoming',
    words: {
      en: { title: 'Software Engineer / Systems Architect' },
      am: { title: 'የሶፍትዌር መሐንዲስ / የሲስተም አርክቴክት' },
      om: { title: 'Injinara sooftiweerii / Arkiteektii sirnaa' },
      ar: { title: 'مهندس/ة برمجيات / مهندس/ة أنظمة' },
    },
  },
];

/** What a page may show of an open job. */
export type OpenJob = { slug: string; words: Record<Lang, JobWords> };

export const openJobs = (): OpenJob[] => JOBS.filter((job) => job.status === 'open').map(({ slug, words }) => ({ slug, words: words as Record<Lang, JobWords> }));

export const openJob = (slug: string): OpenJob | null => openJobs().find((job) => job.slug === slug) ?? null;

export const isOpenJob = (slug: string): boolean => openJob(slug) !== null;

export const upcomingTitles = (): Record<Lang, string>[] =>
  SHOW_UPCOMING ? JOBS.filter((job) => job.status === 'upcoming').map(({ words }) => ({ en: words.en.title, am: words.am.title, om: words.om.title, ar: words.ar.title })) : [];

/** Picture under a link shared on Telegram and WhatsApp. */
export const linkPicture = (slug?: string): string => JOBS.find((job) => job.slug === slug && job.status === 'open')?.picture ?? '/careers/open-jobs-1.png';

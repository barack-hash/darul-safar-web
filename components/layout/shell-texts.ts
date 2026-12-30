import type { Lang } from '@/context/LanguageContext';

type ShellTexts = {
  openMenu: string;
  closeMenu: string;
  language: string;
  call: string;
  callShort: string;
  whatsapp: string;
  /** Under the icon in the bar at the thumb */
  whatsappShort: string;
  map: string;
  privacy: string;
  careers: string;
  skip: string;
  tagline: string;
  /** What each page is for, in a few words, under its name in the menu. */
  about: { ticketing: string; visas: string; pilgrimage: string; tools: string };
};

/** Words of the header, menu and footer. Drafts: the owner approves all public wording. */
export const SHELL_TEXTS: Record<Lang, ShellTexts> = {
  en: {
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    call: 'Call us',
    callShort: 'Call',
    whatsapp: 'Message us on WhatsApp',
    whatsappShort: 'WhatsApp',
    map: 'Open the map',
    privacy: 'Privacy',
    careers: 'Careers',
    skip: 'Go to the main text',
    tagline: 'Flights, visas and Umrah from Addis Ababa.',
    about: { ticketing: 'Ask for a flight price', visas: 'Prepare your papers', pilgrimage: 'Plan your journey', tools: 'Track a flight, see the exchange rate, check the time' },
  },
  am: {
    openMenu: 'ማውጫ ክፈት',
    closeMenu: 'ማውጫ ዝጋ',
    language: 'ቋንቋ',
    call: 'ይደውሉልን',
    callShort: 'ይደውሉ',
    whatsapp: 'በዋትስአፕ ይጻፉልን',
    whatsappShort: 'ዋትስአፕ',
    map: 'ካርታውን ይክፈቱ',
    privacy: 'የግል መረጃ',
    careers: 'ስራ',
    skip: 'ወደ ዋናው ጽሑፍ ሂድ',
    tagline: 'በረራ፣ ቪዛ እና ዑምራ ከአዲስ አበባ።',
    about: { ticketing: 'የበረራ ዋጋ ይጠይቁ', visas: 'ወረቀትዎን ያዘጋጁ', pilgrimage: 'ጉዞዎን ያቅዱ', tools: 'በረራ ይከታተሉ፣ የምንዛሬ ተመንና ሰዓት ይመልከቱ' },
  },
  om: {
    openMenu: 'Baafata bani',
    closeMenu: 'Baafata cufi',
    language: 'Afaan',
    call: 'Nuuf bilbilaa',
    callShort: 'Bilbilaa',
    whatsapp: 'WhatsApp irratti nuuf barreessaa',
    whatsappShort: 'WhatsApp',
    map: 'Kaartaa bani',
    privacy: 'Odeeffannoo dhuunfaa',
    careers: 'Carraa hojii',
    skip: 'Gara barreeffama ijootti darbi',
    tagline: 'Balalii, viizaa fi Umrah Finfinnee irraa.',
    about: { ticketing: 'Gatii balalii gaafadhaa', visas: 'Waraqaa keessan qopheessaa', pilgrimage: 'Imala keessan karoorfadhaa', tools: 'Balalii hordofaa, gatii sharafaa fi sa’aatii ilaalaa' },
  },
  ar: {
    openMenu: 'افتح القائمة',
    closeMenu: 'أغلق القائمة',
    language: 'اللغة',
    call: 'اتصل بنا',
    callShort: 'اتصل',
    whatsapp: 'راسلنا على واتساب',
    whatsappShort: 'واتساب',
    map: 'افتح الخريطة',
    privacy: 'الخصوصية',
    careers: 'الوظائف',
    skip: 'انتقل إلى النص الرئيسي',
    tagline: 'رحلات جوية وتأشيرات وعمرة من أديس أبابا.',
    about: { ticketing: 'اسأل عن سعر الرحلة', visas: 'جهّز أوراقك', pilgrimage: 'خطط لرحلتك', tools: 'تتبع رحلة، اعرف سعر الصرف والوقت' },
  },
};

export const LANG_NAMES: readonly (readonly [Lang, string, string])[] = [
  ['en', 'English', 'EN'],
  ['am', 'አማርኛ', 'አማ'],
  ['om', 'Afaan Oromoo', 'OM'],
  ['ar', 'العربية', 'ع'],
];

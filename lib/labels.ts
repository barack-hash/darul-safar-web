import type { Lang } from '@/context/LanguageContext';

/** Short button labels for the two ways to reach the office. */
export const contactLabels: Record<Lang, { whatsapp: string; call: string }> = {
  en: { whatsapp: 'WhatsApp us', call: 'Call us' },
  ar: { whatsapp: 'راسلنا واتساب', call: 'اتصل بنا' },
  am: { whatsapp: 'በዋትስአፕ ይጻፉ', call: 'ይደውሉልን' },
  om: { whatsapp: 'WhatsApp nuuf barreessaa', call: 'Nuuf bilbilaa' },
};

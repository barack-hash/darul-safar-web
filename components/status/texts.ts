import type { Lang } from '@/context/LanguageContext';

/** Words of the loading, error and offline screens. Drafts: the owner approves all public wording. */

// The few words every page carries are in texts-small.ts.

export const CRASH_TEXTS: Record<Lang, { text: string; offline: string; offlineText: string; home: string }> = {
  en: {
    text: 'Try again. What you typed is kept.',
    offline: 'You are not connected to the internet.',
    offlineText: 'This page opens by itself when the connection is back. What you typed is kept.',
    home: 'Go to the home page',
  },
  am: {
    text: 'እንደገና ይሞክሩ። የጻፉት ተቀምጧል።',
    offline: 'ከኢንተርኔት ጋር አልተገናኙም።',
    offlineText: 'ግንኙነቱ ሲመለስ ይህ ገጽ በራሱ ይከፈታል። የጻፉት ተቀምጧል።',
    home: 'ወደ መነሻ ገጽ ይሂዱ',
  },
  om: {
    text: 'Irra deebi’aa yaalaa. Wanti barreessitan olkaa’ameera.',
    offline: 'Interneetii wajjin wal hin qunnamne.',
    offlineText: 'Yeroo interneetiin deebi’u fuulli kun ofumaan banama. Wanti barreessitan olkaa’ameera.',
    home: 'Gara fuula jalqabaa deemaa',
  },
  ar: {
    text: 'حاول مرة أخرى. ما كتبته محفوظ.',
    offline: 'أنت غير متصل بالإنترنت.',
    offlineText: 'ستُفتح هذه الصفحة وحدها عندما يعود الاتصال. ما كتبته محفوظ.',
    home: 'اذهب إلى الصفحة الرئيسية',
  },
};

export const LOST_TEXTS: Record<Lang, { title: string; text: string }> = {
  en: { title: 'We cannot find this page.', text: 'Go to the home page, or ask us on WhatsApp.' },
  am: { title: 'ይህን ገጽ ማግኘት አልቻልንም።', text: 'ወደ መነሻ ገጽ ይሂዱ፣ ወይም በዋትስአፕ ይጠይቁን።' },
  om: { title: 'Fuula kana argachuu hin dandeenye.', text: 'Gara fuula jalqabaa deemaa, yookaan WhatsApp irratti nu gaafadhaa.' },
  ar: { title: 'لم نجد هذه الصفحة.', text: 'اذهب إلى الصفحة الرئيسية، أو اسألنا على واتساب.' },
};

/** `tap` stands on the small button of the scene. */
export const SCENE_TEXTS: Record<Lang, { tap: string }> = {
  en: { tap: 'Tap the water' },
  am: { tap: 'ውሃውን ይንኩ' },
  om: { tap: 'Bishaan tuqaa' },
  ar: { tap: 'المس الماء' },
};

/** Only on the stored offline page. Calling does not need the internet, so that button stands first there. */
export const OFFLINE_TEXTS: Record<Lang, { call: string; whatsapp: string; noNet: string; back: string; still: string; pack: string }> = {
  en: {
    call: 'Call us',
    whatsapp: 'Message us on WhatsApp',
    noNet: 'Calling works without the internet.',
    back: 'You are connected again. Opening the page…',
    still: 'Still no connection. We keep trying.',
    pack: 'While you wait: what to pack for Umrah',
  },
  am: {
    call: 'ይደውሉልን',
    whatsapp: 'በዋትስአፕ ይጻፉልን',
    noNet: 'ያለ ኢንተርኔትም መደወል ይችላሉ።',
    back: 'ግንኙነቱ ተመልሷል። ገጹ እየተከፈተ ነው…',
    still: 'እስካሁን ግንኙነት የለም። መሞከራችንን እንቀጥላለን።',
    pack: 'እስከዚያ፦ ለዑምራ ምን እንደሚይዙ',
  },
  om: {
    call: 'Nuuf bilbilaa',
    whatsapp: 'WhatsApp irratti nuuf barreessaa',
    noNet: 'Interneetii malee bilbiluun ni danda’ama.',
    back: 'Interneetiin deebi’eera. Fuulli banamaa jira…',
    still: 'Ammas interneetiin hin jiru. Yaaluu itti fufna.',
    pack: 'Hamma sanatti: Umraaf maal akka qabattan',
  },
  ar: {
    call: 'اتصل بنا',
    whatsapp: 'راسلنا على واتساب',
    noNet: 'الاتصال الهاتفي يعمل بدون إنترنت.',
    back: 'عاد الاتصال. نفتح الصفحة…',
    still: 'لا يوجد اتصال حتى الآن. نواصل المحاولة.',
    pack: 'أثناء الانتظار: ماذا تحضر معك للعمرة',
  },
};

export const FORM_TEXTS: Record<Lang, { title: string; text: string; offline: string }> = {
  en: { title: 'Your request was not sent.', text: 'Try again, or send it on WhatsApp. What you typed is kept.', offline: 'You are not connected to the internet. Try again when the connection is back. What you typed is kept.' },
  am: { title: 'ጥያቄዎ አልተላከም።', text: 'እንደገና ይሞክሩ፣ ወይም በዋትስአፕ ይላኩ። የጻፉት ተቀምጧል።', offline: 'ከኢንተርኔት ጋር አልተገናኙም። ግንኙነቱ ሲመለስ እንደገና ይሞክሩ። የጻፉት ተቀምጧል።' },
  om: { title: 'Gaaffiin keessan hin ergamne.', text: 'Irra deebi’aa yaalaa, yookaan WhatsApp irratti ergaa. Wanti barreessitan olkaa’ameera.', offline: 'Interneetii wajjin wal hin qunnamne. Yeroo interneetiin deebi’u irra deebi’aa yaalaa. Wanti barreessitan olkaa’ameera.' },
  ar: { title: 'لم يُرسل طلبك.', text: 'حاول مرة أخرى، أو أرسله على واتساب. ما كتبته محفوظ.', offline: 'أنت غير متصل بالإنترنت. حاول مرة أخرى عندما يعود الاتصال. ما كتبته محفوظ.' },
};

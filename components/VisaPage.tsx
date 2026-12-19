"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertCircle, Send, Globe2, FileText, Camera, Landmark, Files, MessageCircle, ClipboardList } from 'lucide-react';
import { openWhatsApp } from '@/lib/site';
import PageHero from './ui/PageHero';
import ContactPanel from './ui/ContactPanel';
import { useLanguage } from '@/context/LanguageContext';
import DestinationAutocomplete from './DestinationAutocomplete';

const translations = {
  en: {
    title: "Global Visa Consultation Center",
    subtitle: "Navigating international borders with the precision of a global cartographer.",
    heroBadge: "Visa consultation",
    heroCtaText:
      "Prepare your documents, understand requirements, and receive clear guidance before you apply.",
    heroServicePill: "Work • Tourist • Medical • Education",
    formEyebrow: "Start your visa review",
    requirementsEyebrow: "Document readiness",
    processEyebrow: "How it works",
    processTitle: "A clearer path from documents to decision",
    processDesc1: "Pick the visa category that fits your plans.",
    processDesc2: "Gather passport, photos, and supporting documents.",
    processDesc3: "Submit this form so we can review your file.",
    processDesc4: "Receive clear guidance on what to do next.",
    finalEyebrow: "Start with confidence",
    finalTitle: "Ready to review your visa options?",
    finalSubtitle:
      "Share your destination, visa type, and travel window. Darul Safar will help you understand the next step with calm, clear guidance.",
    form: {
      visaType: "Visa Type",
      destination: "Destination",
      fullName: "Full Name",
      phone: "Phone Number",
      month: "Preferred Travel Month",
      submit: "Get Expert Consultation",
      sending: "Sending...",
    },
    options: {
      types: ["Umrah", "Work", "Medical", "Education", "Tourist"],
      destinations: ["Saudi Arabia", "Dubai/UAE", "Thailand", "Turkey", "Schengen"],
      months: ["Next 30 Days", "Within 3 Months", "Plan for Next Year"]
    },
    success: "Thank you! WhatsApp has opened with your enquiry. Press send there and a Darul Safar specialist will reply to you.",
    disclaimer: "Visa issuance is at the sole discretion of the respective Embassy/Consulate.",
    requirements: {
      title: "At a Glance: Standard Requirements",
      passport: "Passport Validity",
      photos: "Photos (Specific Size)",
      financial: "Financial Proof",
      docs: "Supporting Docs",
      sets: {
        saudiUmrah: {
          passportDesc: "Minimum 6 months validity required.",
          photosDesc: "2 recent photos with white background.",
          financialDesc: "Not strictly required for Umrah.",
          docsDesc: "Vaccination card (Meningitis/Yellow Fever)."
        },
        saudiWork: {
          passportDesc: "Minimum 6 months validity required.",
          photosDesc: "2 recent photos with white background.",
          financialDesc: "Not required.",
          docsDesc: "Medical report & Employment Contract."
        },
        dubaiTourist: {
          passportDesc: "Minimum 6 months validity required.",
          photosDesc: "1 passport size photograph.",
          financialDesc: "Bank statement for the last 3 months.",
          docsDesc: "Flight itinerary & Hotel booking."
        },
        schengen: {
          passportDesc: "Minimum 6 months validity required.",
          photosDesc: "Schengen standard (35x45mm).",
          financialDesc: "Bank statement for the last 6 months.",
          docsDesc: "Travel insurance & Itinerary."
        },
        default: {
          passportDesc: "Minimum 6 months validity required.",
          photosDesc: "Recent passport-sized photographs.",
          financialDesc: "Bank statements for the last 3-6 months.",
          docsDesc: "Flight itinerary, hotel booking, etc."
        }
      }
    },
    whatsappBtn: "Send My Checklist to WhatsApp",
    whatsappMsg: "Hi Darul Safar, please send the {destination} {visaType} Visa checklist. I know I need: Passport ({passportDesc}), {photosDesc}, {financialDesc}, and {docsDesc}. What else?"
  },
  ar: {
    title: "مركز الاستعلام عن التأشيرات",
    subtitle: "التنقل عبر الحدود الدولية بدقة رسام الخرائط العالمي.",
    heroBadge: "استشارة التأشيرات",
    heroCtaText: "جهّز مستنداتك، وافهم المتطلبات، واحصل على إرشاد واضح قبل التقديم.",
    heroServicePill: "عمل • سياحة • علاج • تعليم",
    formEyebrow: "ابدأ مراجعة التأشيرة",
    requirementsEyebrow: "جاهزية المستندات",
    processEyebrow: "كيف نعمل",
    processTitle: "مسار أوضح من المستندات إلى القرار",
    processDesc1: "اختر فئة التأشيرة التي تناسب خططك.",
    processDesc2: "اجمع جواز السفر والصور والمستندات الداعمة.",
    processDesc3: "أرسل هذا النموذج لنراجع ملفك.",
    processDesc4: "احصل على إرشاد واضح بشأن الخطوة التالية.",
    finalEyebrow: "ابدأ بثقة",
    finalTitle: "هل أنت مستعد لمراجعة خيارات التأشيرة؟",
    finalSubtitle:
      "شاركنا الوجهة ونوع التأشيرة وموعد السفر، وستساعدك دار السفر على فهم الخطوة التالية بإرشاد واضح وهادئ.",
    form: {
      visaType: "نوع التأشيرة",
      destination: "الوجهة",
      fullName: "الاسم الكامل",
      phone: "رقم الهاتف",
      month: "شهر السفر المفضل",
      submit: "احصل على استشارة خبراء",
      sending: "جاري الإرسال...",
    },
    options: {
      types: ["عمرة", "عمل", "طبي", "تعليم", "سياحة"],
      destinations: ["المملكة العربية السعودية", "دبي/الإمارات", "تايلاند", "تركيا", "شنغن"],
      months: ["خلال 30 يوماً", "خلال 3 أشهر", "خطة للعام القادم"]
    },
    success: "شكراً لك! تم فتح واتساب مع استفسارك. اضغط إرسال هناك وسيرد عليك أخصائي دار السفر.",
    disclaimer: "إصدار التأشيرة يخضع لتقدير السفارة/القنصلية المعنية.",
    requirements: {
      title: "لمحة سريعة: المتطلبات الأساسية",
      passport: "صلاحية الجواز",
      photos: "صور (حجم محدد)",
      financial: "إثبات مالي",
      docs: "مستندات داعمة",
      sets: {
        saudiUmrah: {
          passportDesc: "صلاحية لا تقل عن 6 أشهر.",
          photosDesc: "صورتان حديثتان بخلفية بيضاء.",
          financialDesc: "غير مطلوب بشكل صارم للعمرة.",
          docsDesc: "بطاقة تطعيم (التهاب السحايا/الحمى الصفراء)."
        },
        saudiWork: {
          passportDesc: "صلاحية لا تقل عن 6 أشهر.",
          photosDesc: "صورتان حديثتان بخلفية بيضاء.",
          financialDesc: "غير مطلوب.",
          docsDesc: "تقرير طبي وعقد عمل."
        },
        dubaiTourist: {
          passportDesc: "صلاحية لا تقل عن 6 أشهر.",
          photosDesc: "صورة واحدة بحجم جواز السفر.",
          financialDesc: "كشف حساب بنكي لآخر 3 أشهر.",
          docsDesc: "مسار الرحلة وحجز الفندق."
        },
        schengen: {
          passportDesc: "صلاحية لا تقل عن 6 أشهر.",
          photosDesc: "معيار شنغن (35x45 مم).",
          financialDesc: "كشف حساب بنكي لآخر 6 أشهر.",
          docsDesc: "تأمين سفر ومسار الرحلة."
        },
        default: {
          passportDesc: "صلاحية لا تقل عن 6 أشهر.",
          photosDesc: "صور شخصية حديثة بحجم جواز السفر.",
          financialDesc: "كشوفات حساب بنكية لآخر 3-6 أشهر.",
          docsDesc: "مسار الرحلة، حجز الفندق، إلخ."
        }
      }
    },
    whatsappBtn: "إرسال قائمة المتطلبات إلى واتساب الخاص بي",
    whatsappMsg: "مرحباً دار السفر، يرجى إرسال قائمة متطلبات تأشيرة {visaType} إلى {destination}. أعلم أنني بحاجة إلى: جواز سفر ({passportDesc})، {photosDesc}، {financialDesc}، و {docsDesc}. ماذا أيضاً؟"
  },
  am: {
    title: "የቪዛ መጠየቂያ ማዕከል",
    subtitle: "ዓለም አቀፍ ድንበሮችን በዓለም አቀፍ ካርታ አዘጋጅ ትክክለኛነት ማሰስ።",
    heroBadge: "የቪዛ ምክር",
    heroCtaText: "ሰነዶችዎን ያዘጋጁ፣ መስፈርቶችን ይረዱ፣ እና ከማመልከትዎ በፊት ግልጽ መመሪያ ያግኙ።",
    heroServicePill: "ስራ • ቱሪስት • ህክምና • ትምህርት",
    formEyebrow: "የቪዛ ግምገማዎን ይጀምሩ",
    requirementsEyebrow: "የሰነድ ዝግጁነት",
    processEyebrow: "እንዴት እንሰራለን",
    processTitle: "ከሰነዶች እስከ ውሳኔ የበለጠ ግልጽ መንገድ",
    processDesc1: "ከእቅድዎ ጋር የሚስማማውን የቪዛ ምድብ ይምረጡ።",
    processDesc2: "ፓስፖርት፣ ፎቶዎች እና ደጋፊ ሰነዶችን ያዝዙ።",
    processDesc3: "ፋይልዎን እንድንገምግም ይህን ቅጽ ይላኩ።",
    processDesc4: "ቀጣዩን እርምጃ በግልጽ ይወቁ።",
    finalEyebrow: "በመተማመን ይጀምሩ",
    finalTitle: "የቪዛ አማራጮችዎን ለመገምገም ዝግጁ ነዎት?",
    finalSubtitle:
      "መዳረሻዎን፣ የቪዛ አይነትዎን እና የጉዞ ጊዜዎን ያጋሩን። ዳሩል ሰፈር ቀጣዩን እርምጃ በግልጽና በተረጋጋ መመሪያ እንዲረዱ ይረዳዎታል።",
    form: {
      visaType: "የቪዛ አይነት",
      destination: "መዳረሻ",
      fullName: "ሙሉ ስም",
      phone: "ስልክ ቁጥር",
      month: "ተመራጭ የጉዞ ወር",
      submit: "የባለሙያ ምክር ያግኙ",
      sending: "በመላክ ላይ...",
    },
    options: {
      types: ["ዑምራ", "ስራ", "ህክምና", "ትምህርት", "ቱሪስት"],
      destinations: ["ሳዑዲ አረቢያ", "ዱባይ/አረብ ኤምሬትስ", "ታይላንድ", "ቱርክ", "ሼንገን"],
      months: ["በቀጣይ 30 ቀናት", "በ3 ወራት ውስጥ", "ለሚቀጥለው ዓመት እቅድ"]
    },
    success: "እናመሰግናለን! ዋትስአፕ ከጥያቄዎ ጋር ተከፍቷል። እዚያ «ላክ» የሚለውን ይጫኑ፤ የዳሩል ሰፈር ባለሙያ ይመልስልዎታል።",
    disclaimer: "ቪዛ መስጠት በሚመለከተው ኤምባሲ/ቆንስላ ውሳኔ ላይ የተመሰረተ ነው።",
    requirements: {
      title: "በአጭሩ፡ መደበኛ መስፈርቶች",
      passport: "የፓስፖርት ትክክለኛነት",
      photos: "ፎቶዎች (ልዩ መጠን)",
      financial: "የፋይናንስ ማስረጃ",
      docs: "ደጋፊ ሰነዶች",
      sets: {
        saudiUmrah: {
          passportDesc: "ቢያንስ የ6 ወራት ትክክለኛነት ያስፈልጋል።",
          photosDesc: "2 የቅርብ ጊዜ ፎቶዎች ከነጭ ጀርባ ጋር።",
          financialDesc: "ለዑምራ በጥብቅ አይጠየቅም።",
          docsDesc: "የክትባት ካርድ (ማጅራት ገትር/ቢጫ ወባ)።"
        },
        saudiWork: {
          passportDesc: "ቢያንስ የ6 ወራት ትክክለኛነት ያስፈልጋል።",
          photosDesc: "2 የቅርብ ጊዜ ፎቶዎች ከነጭ ጀርባ ጋር።",
          financialDesc: "አይጠየቅም።",
          docsDesc: "የህክምና ሪፖርት እና የስራ ውል"
        },
        dubaiTourist: {
          passportDesc: "ቢያንስ የ6 ወራት ትክክለኛነት ያስፈልጋል።",
          photosDesc: "1 የፓስፖርት መጠን ፎቶግራፍ።",
          financialDesc: "የባንክ መግለጫዎች ላለፉት 3 ወራት።",
          docsDesc: "የበረራ ትኬት እና የሆቴል ቦታ ማስያዣ።"
        },
        schengen: {
          passportDesc: "ቢያንስ የ6 ወራት ትክክለኛነት ያስፈልጋል።",
          photosDesc: "የሼንገን መደበኛ (35x45mm)።",
          financialDesc: "የባንክ መግለጫዎች ላለፉት 6 ወራት።",
          docsDesc: "የጉዞ ኢንሹራንስ እና የበረራ ትኬት።"
        },
        default: {
          passportDesc: "ቢያንስ የ6 ወራት ትክክለኛነት ያስፈልጋል።",
          photosDesc: "የቅርብ ጊዜ የፓስፖርት መጠን ፎቶግራፎች።",
          financialDesc: "የባንክ መግለጫዎች ላለፉት 3-6 ወራት።",
          docsDesc: "የበረራ ትኬት፣ የሆቴል ቦታ ማስያዣ፣ ወዘተ።"
        }
      }
    },
    whatsappBtn: "የመስፈርቶች ዝርዝር ወደ ዋትስአፕ ይላኩልኝ",
    whatsappMsg: "ሰላም ዳሩል ሰፈር፣ እባክዎ የ {destination} {visaType} ቪዛ መስፈርቶች ዝርዝር ይላኩልኝ። ፓስፖርት ({passportDesc})፣ {photosDesc}፣ {financialDesc} እና {docsDesc} እንደሚያስፈልገኝ አውቃለሁ። ሌላ ምን ያስፈልጋል?"
  },
  om: {
    title: "Wiirtuu Gaaffii Viizaa",
    subtitle: "Daangaa idil-addunyaa sirnawaa ta'een qaxxaamuruu.",
    heroBadge: "Gorsa viizaa",
    heroCtaText:
      "Sanadoota kee qopheessi, ulaagaalee hubadhu, fi osoo hin galmeessin dura qajeelfama ifaa argadhu.",
    heroServicePill: "Hojii • Turistii • Yaala • Barnoota",
    formEyebrow: "Sakatta'iinsa viizaa kee jalqabi",
    requirementsEyebrow: "Qophii sanadootaa",
    processEyebrow: "Akkaataa itti hojjennu",
    processTitle: "Daandii ifa ta'e sanadoota irraa gara murteetti",
    processDesc1: "Gosa viizaa karoora kee waliin wal simu filadhu.",
    processDesc2: "Paaspoortii, suuraa, fi sanadoota deeggarsaa walitti qabi.",
    processDesc3: "Unka kana galchi akka faayilii kee ilaalnuuf.",
    processDesc4: "Tarkaanfii itti aanu irratti qajeelfama ifaa argadhu.",
    finalEyebrow: "Amanamummaadhaan jalqabi",
    finalTitle: "Filannoowwan viizaa kee ilaaluuf qophiidhaa?",
    finalSubtitle:
      "Bakka deemtu, gosa viizaa, fi yeroo imalaa nuuf qoodi. Darul Safar tarkaanfii itti aanu qajeelfama ifaa fi tasgabbaa'aa waliin akka hubattu si gargaara.",
    form: {
      visaType: "Gosa Viizaa",
      destination: "Bakka Deeman",
      fullName: "Maqaa Guutuu",
      phone: "Lakkoofsa Bilbilaa",
      month: "Ji'a Imalaa Filatame",
      submit: "Gorsa Ogeessaa Argadhaa",
      sending: "Ergamaa Jira...",
    },
    options: {
      types: ["Umrah", "Hojii", "Yaala", "Barnoota", "Turistii"],
      destinations: ["Saawud Arabiyaa", "Dubay/UAE", "Taaylaandi", "Tarkii", "Schengen"],
      months: ["Guyyoota 30 Itti Aanan", "Ji'oota 3 Keessatti", "Karoora Bara Itti Aanuu"]
    },
    success: "Galatoomaa! WhatsApp gaaffii keessan waliin banameera. Achitti 'ergi' tuqaa; ogeessi Darul Safar isiniif deebisa.",
    disclaimer: "Viizaa kennuun murtee Embaasii/Qoonsilaa dhimmi ilaallatu qofa irratti hundaa'a.",
    requirements: {
      title: "Ilaalcha Tokkoon: Ulaagaalee Idilee",
      passport: "Yeroo Paaspoortii",
      photos: "Suuraa (Hanga Murtaa'e)",
      financial: "Ragaa Faayinaansii",
      docs: "Sanadoota Deeggaran",
      sets: {
        saudiUmrah: {
          passportDesc: "Yoo xiqqaate ji'oota 6f tajaajiluu qaba.",
          photosDesc: "Suuraa 2 duuba adii qabu.",
          financialDesc: "Umraaf dirqama miti.",
          docsDesc: "Kaardii talaallii (Meningitis/Yellow Fever)."
        },
        saudiWork: {
          passportDesc: "Yoo xiqqaate ji'oota 6f tajaajiluu qaba.",
          photosDesc: "Suuraa 2 duuba adii qabu.",
          financialDesc: "Hin barbaachisu.",
          docsDesc: "Gabaasa yaalaa fi waliigaltee hojii."
        },
        dubaiTourist: {
          passportDesc: "Yoo xiqqaate ji'oota 6f tajaajiluu qaba.",
          photosDesc: "Suuraa 1 hanga paaspoortii.",
          financialDesc: "Ibsa baankii ji'oota 3 darban.",
          docsDesc: "Tikeetii balalii fi galmee hoteelaa."
        },
        schengen: {
          passportDesc: "Yoo xiqqaate ji'oota 6f tajaajiluu qaba.",
          photosDesc: "Sadarkaa Schengen (35x45mm).",
          financialDesc: "Ibsa baankii ji'oota 6 darban.",
          docsDesc: "Inshuraansii imalaa fi tikeetii balalii."
        },
        default: {
          passportDesc: "Yoo xiqqaate ji'oota 6f tajaajiluu qaba.",
          photosDesc: "Suuraa dhihootti kaafame hanga paaspoortii.",
          financialDesc: "Ibsa baankii ji'oota 3-6 darban.",
          docsDesc: "Tikeetii balalii, galmee hoteelaa, fi kkf."
        }
      }
    },
    whatsappBtn: "Tarree Ulaagaalee WhatsApp Kootti Ergi",
    whatsappMsg: "Akkam Darul Safar, maaloo tarree ulaagaalee viizaa {destination} {visaType} naaf ergaa. Paaspoortii ({passportDesc}), {photosDesc}, {financialDesc}, fi {docsDesc} akkan barbaadu beeka. Maal biraatu barbaachisa?"
  }
};

export default function VisaPage() {
  const { lang } = useLanguage();
  const t = translations[lang as keyof typeof translations] ?? translations.en;
  const formRef = useRef<HTMLElement | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const isSubmitting = false;
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    visaType: '',
    destination: '',
    fullName: '',
    phone: '',
    month: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
    if (submitError) setSubmitError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const statusText = {
    en: {
      fillAllFields: 'Please complete all fields before submitting.',
      invalidPhone: 'Please enter a valid phone number.',
      submitError: 'We could not submit your inquiry right now. Please try again.',
      submitAnother: 'Submit Another Inquiry'
    },
    ar: {
      fillAllFields: 'يرجى إكمال جميع الحقول قبل الإرسال.',
      invalidPhone: 'يرجى إدخال رقم هاتف صحيح.',
      submitError: 'تعذر إرسال طلبك الآن. يرجى المحاولة مرة أخرى.',
      submitAnother: 'إرسال طلب آخر'
    },
    am: {
      fillAllFields: 'እባክዎ ከመላክዎ በፊት ሁሉንም መስኮች ይሙሉ።',
      invalidPhone: 'እባክዎ ትክክለኛ የስልክ ቁጥር ያስገቡ።',
      submitError: 'ጥያቄዎን አሁን መላክ አልተቻለም። እባክዎ ዳግም ይሞክሩ።',
      submitAnother: 'ሌላ ጥያቄ ያስገቡ'
    },
    om: {
      fillAllFields: 'Maaloo osoo hin erginiin dura dirreewwan hunda guutaa.',
      invalidPhone: 'Maaloo lakkoofsa bilbilaa sirrii galchi.',
      submitError: 'Gaaffiin keessan amma ergamuu hin dandeenye. Maaloo irra deebi aa yaali.',
      submitAnother: 'Gaaffii Biroo Galchi'
    }
  }[lang];

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.visaType || !formData.destination || !formData.fullName || !formData.phone || !formData.month) {
      setSubmitError(statusText.fillAllFields);
    }

    if (!formData.fullName.trim()) {
      errors.fullName = statusText.fillAllFields;
    }

    const normalizedPhone = formData.phone.replace(/\s+/g, '');
    if (!/^\+?[0-9]{8,15}$/.test(normalizedPhone)) {
      errors.phone = statusText.invalidPhone;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0 && !(!formData.visaType || !formData.destination || !formData.fullName || !formData.phone || !formData.month);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateForm()) return;

    // The enquiry goes to the Darul Safar WhatsApp number as a ready-to-send message.
    openWhatsApp(
      [
        'Salam Darul Safar, I would like a visa consultation.',
        `Visa type: ${formData.visaType}`,
        `Destination: ${formData.destination}`,
        `Travel month: ${formData.month}`,
        `Name: ${formData.fullName.trim()}`,
        `Phone: ${formData.phone.trim()}`
      ].join('\n')
    );
    setIsSubmitted(true);
    setFieldErrors({});
    setFormData({ visaType: '', destination: '', fullName: '', phone: '', month: '' });
  };

  const getActiveReqSet = () => {
    const dest = formData.destination;
    const normalizedDest = dest.toLowerCase();
    const type = formData.visaType;
    
    const isSaudi = normalizedDest.includes('saudi') || dest === t.options.destinations[0];
    const isDubai = normalizedDest.includes('dubai') || normalizedDest.includes('united arab emirates') || dest === t.options.destinations[1];
    const isSchengen = normalizedDest.includes('schengen') || dest === t.options.destinations[4];

    if (isSaudi && type === t.options.types[0]) return t.requirements.sets.saudiUmrah; // Saudi Arabia + Umrah
    if (isSaudi && type === t.options.types[1]) return t.requirements.sets.saudiWork; // Saudi Arabia + Work
    if (isDubai && type === t.options.types[4]) return t.requirements.sets.dubaiTourist; // Dubai/UAE + Tourist
    if (isSchengen) return t.requirements.sets.schengen; // Schengen
    
    return t.requirements.sets.default;
  };

  const activeReqs = getActiveReqSet();

  const handleWhatsApp = () => {
    const dest = formData.destination || '[Destination]';
    const type = formData.visaType || '[Visa Type]';
    
    let msg = t.whatsappMsg
      .replace('{destination}', dest)
      .replace('{visaType}', type)
      .replace('{passportDesc}', activeReqs.passportDesc)
      .replace('{photosDesc}', activeReqs.photosDesc)
      .replace('{financialDesc}', activeReqs.financialDesc)
      .replace('{docsDesc}', activeReqs.docsDesc);
      
    openWhatsApp(msg);
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-gray-900 transition focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30';
  const labelClass = 'block text-sm font-bold text-slate-700';

  return (
    <div className="relative w-full min-h-screen overflow-hidden">

      <PageHero
        portraitImage="/services/visas-portrait.jpg"
        portraitClassName="-top-[20%] h-[120%]"
        image="/services/VDS11.jpg"
        alt="Darul Safar visa and document services"
        title={t.title}
        subtitle={t.subtitle}
        primaryLabel={t.form.submit}
        onPrimary={scrollToForm}
      />

      {/* Visa review form */}
      <section
        id="visa-review"
        ref={formRef}
        className="relative z-20 mx-auto -mt-10 w-full max-w-3xl scroll-mt-24 px-4 pb-14 md:-mt-14 md:px-8 md:pb-20"
      >
        <div className="relative rounded-[1.75rem] border border-white/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.08)] md:p-8">

          <div className="relative z-10 mb-5">
            <h2 className="font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-4xl">
              {t.form.submit}
            </h2>
          </div>

          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                onSubmit={handleSubmit}
                className="relative z-10 space-y-5"
              >
                {submitError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 font-body text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className={labelClass}>{t.form.visaType}</label>
                    <select
                      name="visaType"
                      value={formData.visaType}
                      onChange={handleChange}
                      required
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="" disabled className="text-gray-500">
                        Select...
                      </option>
                      {t.options.types.map((opt, i) => (
                        <option key={i} value={opt} className="bg-white text-gray-900">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <DestinationAutocomplete
                      value={formData.destination}
                      onChange={(value) => {
                        if (fieldErrors.destination) {
                          setFieldErrors((prev) => ({ ...prev, destination: '' }));
                        }
                        if (submitError) setSubmitError('');
                        setFormData((prev) => ({ ...prev, destination: value }));
                      }}
                      placeholder="Select destination country or region"
                      label={t.form.destination}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className={labelClass}>{t.form.fullName}</label>
                    <input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      type="text"
                      className={inputClass}
                      placeholder="John Doe"
                    />
                    {fieldErrors.fullName && (
                      <p className="font-body text-xs text-red-600">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className={labelClass}>{t.form.phone}</label>
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      type="tel"
                      className={`${inputClass} placeholder:text-gray-400`}
                      placeholder="+251..."
                    />
                    {fieldErrors.phone && (
                      <p className="font-body text-xs text-red-600">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className={labelClass}>{t.form.month}</label>
                    <select
                      name="month"
                      value={formData.month}
                      onChange={handleChange}
                      required
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="" disabled className="text-gray-500">
                        Select...
                      </option>
                      {t.options.months.map((opt, i) => (
                        <option key={i} value={opt} className="bg-white text-gray-900">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col items-stretch gap-4 border-t border-slate-200/70 pt-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-3 text-sm text-slate-600">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600/90" aria-hidden />
                    <p>{t.disclaimer}</p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-8 font-black text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
                  >
                    {isSubmitting ? t.form.sending : t.form.submit}
                    {!isSubmitting && <Send className="h-4 w-4" aria-hidden />}
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                initial={false}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 flex flex-col items-center justify-center rounded-[2rem] border border-emerald-100/80 bg-emerald-50/40 px-6 py-14 text-center md:py-16"
              >
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-700 shadow-sm">
                  <CheckCircle className="h-10 w-10" aria-hidden />
                </div>
                <h3 className="mb-4 max-w-lg font-headline text-2xl font-bold text-slate-900 md:text-3xl">
                  {t.success}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4 rounded-2xl border border-slate-200 bg-white px-8 py-3 font-bold text-slate-900 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50/50"
                >
                  {statusText.submitAnother}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Process: four steps joined by a dashed line */}
      <section className="mx-auto w-full max-w-7xl px-5 pb-14 md:px-8 md:pb-20">
        <h2 className="font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-4xl">
          {t.processTitle}
        </h2>
        <ol className="mt-7 grid gap-0 md:mt-10 md:grid-cols-4 md:gap-6">
          {[
            { title: t.form.visaType, desc: t.processDesc1, Icon: FileText },
            { title: t.requirements.docs, desc: t.processDesc2, Icon: ClipboardList },
            { title: t.form.submit, desc: t.processDesc3, Icon: Send },
            { title: t.whatsappBtn, desc: t.processDesc4, Icon: MessageCircle }
          ].map((item, i, all) => {
            const StepIcon = item.Icon;
            return (
              <li key={i} className="relative flex gap-4 pb-8 last:pb-0 md:flex-col md:gap-5 md:pb-0">
                {i < all.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-7 top-14 h-[calc(100%-3.5rem)] border-l-2 border-dashed border-emerald-700/25 md:left-14 md:top-7 md:h-0 md:w-[calc(100%-2rem)] md:border-l-0 md:border-t-2"
                  />
                )}
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-emerald-100">
                  <StepIcon className="h-6 w-6" aria-hidden />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">
                    {i + 1}
                  </span>
                </div>
                <div className="min-w-0 pt-1 md:pt-0">
                  <h3 className="text-lg font-black leading-tight tracking-tight text-slate-950">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-slate-600">{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Requirements */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-14 md:px-8 md:pb-20">
        <h2 className="px-1 font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-4xl">
          {t.requirements.title}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {[
            { title: t.requirements.passport, desc: activeReqs.passportDesc, Icon: FileText },
            { title: t.requirements.photos, desc: activeReqs.photosDesc, Icon: Camera },
            { title: t.requirements.financial, desc: activeReqs.financialDesc, Icon: Landmark },
            { title: t.requirements.docs, desc: activeReqs.docsDesc, Icon: Files }
          ].map((req) => {
            const ReqIcon = req.Icon;
            return (
              <div
                key={req.title}
                className="flex gap-4 rounded-[1.5rem] border border-white/80 bg-white/80 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.06)] lg:flex-col lg:p-6"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                  <ReqIcon className="h-6 w-6" aria-hidden />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black leading-tight text-slate-950">{req.title}</h3>
                  <p className="mt-1 text-[15px] leading-6 text-slate-600">{req.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ContactPanel
        title={t.finalTitle}
        subtitle={t.finalSubtitle}
        primaryLabel={t.form.submit}
        onPrimary={scrollToForm}
      />
    </div>
  );
}

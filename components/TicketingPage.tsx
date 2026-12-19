"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  Users,
  Calendar,
  MessageCircle,
  Briefcase,
  AlertCircle,
  CheckCircle,
  MapPin,
  Building2,
  Landmark,
  Globe2
} from 'lucide-react';
import { openWhatsApp } from '@/lib/site';
import PageHero from './ui/PageHero';
import ContactPanel from './ui/ContactPanel';
import { useLanguage } from '@/context/LanguageContext';
import AirportAutocomplete from './AirportAutocomplete';

const translations = {
  en: {
    title: "Global Air Ticketing & Logistics",
    subtitle: "Seamless flight arrangements through our elite airline network. Best rates guaranteed.",
    partners: "Our Elite Airline Partners",
    partnersTitle: "Trusted airline access",
    heroBadge: "Global ticketing",
    heroCtaText:
      "Compare routes, coordinate airlines, and book international flights with clear guidance from Darul Safar.",
    heroAirlinePill: "Ethiopian • Qatar • Saudia • Emirates",
    routesEyebrow: "Popular routes",
    baggageEyebrow: "Airline guidance",
    finalEyebrow: "Ready when you are",
    finalTitle: "Plan your next flight with clarity.",
    finalSubtitle:
      "Share your route, travel date, and passenger count. Darul Safar will help you compare options and move with confidence.",
    form: {
      title: "Flight Inquiry",
      departure: "Departure City",
      destination: "Destination City",
      date: "Preferred Date",
      passengers: "Number of Passengers",
      whatsappBtn: "Get Best Price on WhatsApp",
    },
    whatsappMsg: "Hi Darul Safar, I want to book a flight from {departure} to {destination} on {date} for {passengers} people. Please send me the best price!",
    popularRoutes: {
      title: "Top Destinations",
      dubai: "Dubai, UAE",
      dubaiDesc: "Daily flights with Emirates & FlyDubai.",
      jeddah: "Jeddah, KSA",
      jeddahDesc: "Direct routes for Umrah & Business.",
      istanbul: "Istanbul, Turkey",
      istanbulDesc: "Connecting Europe and Asia.",
      london: "London, UK",
      londonDesc: "Premium direct flights via Ethiopian.",
    },
    baggageGuide: {
      title: "Baggage & Services Guide",
      ethiopian: "2x 23kg bags included",
      qatar: "Award-winning service",
      saudia: "Generous baggage allowance",
      emirates: "Premium In-flight Dining"
    }
  },
  ar: {
    title: "حجز التذاكر العالمية والخدمات اللوجستية",
    subtitle: "ترتيبات طيران سلسة من خلال شبكة خطوطنا الجوية النخبة. أفضل الأسعار مضمونة.",
    partners: "شركاؤنا من الخطوط الجوية النخبة",
    partnersTitle: "وصول موثوق إلى شركات الطيران",
    heroBadge: "تذاكر عالمية",
    heroCtaText:
      "قارن المسارات، ونسق مع شركات الطيران، واحجز الرحلات الدولية بإرشاد واضح من دار السفر.",
    heroAirlinePill: "الإثيوبية • القطرية • السعودية • الإمارات",
    routesEyebrow: "المسارات الشائعة",
    baggageEyebrow: "إرشادات شركات الطيران",
    finalEyebrow: "جاهزون عندما تكون مستعداً",
    finalTitle: "خطط لرحلتك القادمة بوضوح.",
    finalSubtitle:
      "شاركنا المسار وتاريخ السفر وعدد الركاب، وستساعدك دار السفر على مقارنة الخيارات والتحرك بثقة.",
    form: {
      title: "استفسار عن رحلة",
      departure: "مدينة المغادرة",
      destination: "مدينة الوصول",
      date: "التاريخ المفضل",
      passengers: "عدد الركاب",
      whatsappBtn: "احصل على أفضل سعر على واتساب",
    },
    whatsappMsg: "مرحباً دار السفر، أريد حجز رحلة من {departure} إلى {destination} بتاريخ {date} لـ {passengers} أشخاص. يرجى إرسال أفضل سعر!",
    popularRoutes: {
      title: "أفضل الوجهات",
      dubai: "دبي، الإمارات",
      dubaiDesc: "رحلات يومية مع طيران الإمارات وفلاي دبي.",
      jeddah: "جدة، السعودية",
      jeddahDesc: "رحلات مباشرة للعمرة والأعمال.",
      istanbul: "إسطنبول، تركيا",
      istanbulDesc: "ربط أوروبا وآسيا.",
      london: "لندن، المملكة المتحدة",
      londonDesc: "رحلات مباشرة فاخرة عبر الخطوط الإثيوبية.",
    },
    baggageGuide: {
      title: "دليل الأمتعة والخدمات",
      ethiopian: "حقيبتان بوزن 23 كجم متضمنة",
      qatar: "خدمة حائزة على جوائز",
      saudia: "وزن أمتعة سخي",
      emirates: "طعام فاخر على متن الطائرة"
    }
  },
  am: {
    title: "ዓለም አቀፍ የአየር ትኬት እና ሎጂስቲክስ",
    subtitle: "በእኛ ምርጥ የአየር መንገድ አውታረ መረብ በኩል እንከን የለሽ የበረራ ዝግጅቶች። ምርጥ ዋጋዎች ተረጋግጠዋል።",
    partners: "የእኛ ምርጥ የአየር መንገድ አጋሮች",
    partnersTitle: "የታመነ የአየር መንገድ ተደራሽነት",
    heroBadge: "ዓለም አቀፍ ትኬት",
    heroCtaText:
      "መስመሮችን ያወዳድሩ፣ የአየር መንገዶችን ያቀናብሩ፣ እና በዳሩል ሰፈር ግልጽ መመሪያ ዓለም አቀፍ በረራዎችን ይያዙ።",
    heroAirlinePill: "ኢትዮጵያን • ኳታር • ሳዑዲያ • ኤሚሬትስ",
    routesEyebrow: "ታዋቂ መስመሮች",
    baggageEyebrow: "የአየር መንገድ መመሪያ",
    finalEyebrow: "እርስዎ ሲዘጋጁ እኛም ዝግጁ ነን",
    finalTitle: "ቀጣዩን በረራዎን በግልጽነት ያቅዱ።",
    finalSubtitle:
      "መስመርዎን፣ የጉዞ ቀንዎን እና የተሳፋሪዎችን ብዛት ያጋሩን። ዳሩል ሰፈር አማራጮችን እንዲያወዳድሩ እና በመተማመን እንዲጓዙ ይረዳዎታል።",
    form: {
      title: "የበረራ ጥያቄ",
      departure: "መነሻ ከተማ",
      destination: "መድረሻ ከተማ",
      date: "የሚመረጥበት ቀን",
      passengers: "የመንገደኞች ብዛት",
      whatsappBtn: "በዋትስአፕ ምርጥ ዋጋ ያግኙ",
    },
    whatsappMsg: "ሰላም ዳሩል ሰፈር፣ ከ {departure} ወደ {destination} በ {date} ለ {passengers} ሰዎች በረራ መያዝ እፈልጋለሁ። እባክዎ ምርጥ ዋጋ ይላኩልኝ!",
    popularRoutes: {
      title: "ዋና መዳረሻዎች",
      dubai: "ዱባይ፣ የተባበሩት አረብ ኤሚሬቶች",
      dubaiDesc: "በየቀኑ በኤሚሬትስ እና ፍላይ ዱባይ በረራዎች።",
      jeddah: "ጂዳ፣ ሳዑዲ አረቢያ",
      jeddahDesc: "ለዑምራ እና ንግድ ቀጥታ መስመሮች።",
      istanbul: "ኢስታንቡል፣ ቱርክ",
      istanbulDesc: "አውሮፓን እና እስያን ማገናኘት።",
      london: "ለንደን፣ ዩናይትድ ኪንግደም",
      londonDesc: "በኢትዮጵያ አየር መንገድ ፕሪሚየም ቀጥታ በረራዎች።",
    },
    baggageGuide: {
      title: "የሻንጣ እና አገልግሎቶች መመሪያ",
      ethiopian: "2x 23 ኪ.ግ ሻንጣዎች ተካትተዋል",
      qatar: "ተሸላሚ አገልግሎት",
      saudia: "ለጋስ የሻንጣ አበል",
      emirates: "ፕሪሚየም የበረራ ውስጥ ምግብ"
    }
  },
  om: {
    title: "Tikeetii Qilleensaa Idil-addunyaa fi Loojistiksii",
    subtitle: "Qophii balalii rakkoo hin qabne karaa networkii daandii qilleensaa keenya filatamaa ta'een. Gatiin gaariin mirkanaa'aadha.",
    partners: "Michoota Daandii Qilleensaa Keenya Filatamoo",
    partnersTitle: "Seenuu daandii xiyyaaraa amanamaa",
    heroBadge: "Tikeetii idil-addunyaa",
    heroCtaText:
      "Daandii balalii wal bira qabi, daandii xiyyaaraa qindeessi, balalii idil-addunyaa qajeelfama ifaa Darul Safar waliin qabsiisi.",
    heroAirlinePill: "Ethiopian • Qatar • Saudia • Emirates",
    routesEyebrow: "Daandiiwwan beekamoo",
    baggageEyebrow: "Qajeelfama daandii xiyyaaraa",
    finalEyebrow: "Yeroo ati qophooftu nutis qophiidha",
    finalTitle: "Balalii kee itti aanu iftoominaan karoorsi.",
    finalSubtitle:
      "Daandii, guyyaa imalaa, fi baay'ina imaltootaa nuuf qoodi. Darul Safar filannoowwan wal bira qabuufi amantaan imaluuf si gargaara.",
    form: {
      title: "Gaaffii Balalii",
      departure: "Magaalaa Ka'umsaa",
      destination: "Magaalaa Gahumsaa",
      date: "Guyyaa Filatamaa",
      passengers: "Baay'ina Imaltootaa",
      whatsappBtn: "Gatii Gaarii WhatsApp Irraan Argadhu",
    },
    whatsappMsg: "Akkam Darul Safar, balalii {departure} irraa gara {destination} guyyaa {date} namoota {passengers} tiif qabsiisuu barbaada. Maaloo gatii gaarii naaf ergaa!",
    popularRoutes: {
      title: "Bakkeewwan Gahumsaa Beekamoo",
      dubai: "Dubaa'ii, UAE",
      dubaiDesc: "Balalii guyyaa guyyaa Emirates fi FlyDubai waliin.",
      jeddah: "Jiddaa, KSA",
      jeddahDesc: "Daandii kallattii Umrah fi Bizinasiif.",
      istanbul: "Istanbuul, Tarkii",
      istanbulDesc: "Awurooppaa fi Eeshiyaa walquunnamsiisuu.",
      london: "Landan, UK",
      londonDesc: "Balalii kallattii sadarkaa olaanaa daandii xiyyaaraa Itoophiyaatiin.",
    },
    baggageGuide: {
      title: "Qajeelfama Meeshaa fi Tajaajilootaa",
      ethiopian: "Borsaa 2x 23kg of keessatti qabata",
      qatar: "Tajaajila badhaasa argate",
      saudia: "Eeyyama meeshaa gaarii",
      emirates: "Nyaata balalii keessaa sadarkaa olaanaa"
    }
  }
};

const airlinePartners = [
  { name: "Ethiopian Airlines", logo: "/ethiopian.png", url: "https://www.ethiopianairlines.com/" },
  { name: "Qatar Airways", logo: "/qatar.png", url: "https://www.qatarairways.com/" },
  { name: "Saudia", logo: "/saudia.png", url: "https://www.saudia.com/" },
  { name: "Emirates", logo: "/emirates.png", url: "https://www.emirates.com/" }
];

export default function TicketingPage() {
  const { lang } = useLanguage();
  const t = translations[lang as keyof typeof translations] ?? translations.en;
  const formRef = useRef<HTMLElement | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    departure: 'Addis Ababa',
    destination: '',
    date: '',
    passengers: '1'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
    if (submitState !== 'idle') {
      setSubmitState('idle');
      setSubmitMessage('');
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const statusText = {
    en: {
      fillAllFields: 'Please complete all fields before continuing.',
      invalidPassengers: 'Passengers must be at least 1.',
      invalidDate: 'Please choose today or a future date.',
      success: 'Your request is ready. WhatsApp has been opened with your flight details.',
      error: 'Unable to open WhatsApp right now. Please try again.'
    },
    ar: {
      fillAllFields: 'يرجى إكمال جميع الحقول قبل المتابعة.',
      invalidPassengers: 'يجب أن يكون عدد الركاب 1 على الأقل.',
      invalidDate: 'يرجى اختيار تاريخ اليوم أو تاريخ مستقبلي.',
      success: 'طلبك جاهز. تم فتح واتساب مع تفاصيل الرحلة.',
      error: 'تعذر فتح واتساب الآن. يرجى المحاولة مرة أخرى.'
    },
    am: {
      fillAllFields: 'እባክዎ ከመቀጠልዎ በፊት ሁሉንም መስኮች ይሙሉ።',
      invalidPassengers: 'የተሳፋሪ ብዛት ቢያንስ 1 መሆን አለበት።',
      invalidDate: 'እባክዎ የዛሬን ወይም የወደፊት ቀን ይምረጡ።',
      success: 'ጥያቄዎ ዝግጁ ነው። ዋትስአፕ ከየበረራ ዝርዝሮች ጋር ተከፍቷል።',
      error: 'ዋትስአፕን አሁን መክፈት አልተቻለም። እባክዎ ዳግም ይሞክሩ።'
    },
    om: {
      fillAllFields: 'Maaloo osoo hin itti fufiin dura dirreewwan hunda guutaa.',
      invalidPassengers: 'Baay inni imaltootaa yoo xiqqaate 1 ta uu qaba.',
      invalidDate: 'Maaloo guyyaa har aa yookaan gara fuulduraa fili.',
      success: 'Gaaffiin kee qophaa eera. WhatsApp odeeffannoo balalii keetiin banameera.',
      error: 'WhatsApp amma banuu hin dandeenye. Maaloo irra deebi aa yaali.'
    }
  }[lang];

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.departure.trim() || !formData.destination.trim() || !formData.date || !formData.passengers) {
      setSubmitState('error');
      setSubmitMessage(statusText.fillAllFields);
    }

    if (Number(formData.passengers) < 1) {
      errors.passengers = statusText.invalidPassengers;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(formData.date);
    if (!formData.date || Number.isNaN(selectedDate.getTime()) || selectedDate < today) {
      errors.date = statusText.invalidDate;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0 && !!formData.departure.trim() && !!formData.destination.trim() && !!formData.date && !!formData.passengers;
  };

  const handleWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage('');
    setSubmitState('idle');
    if (!validateForm()) return;

    setIsSubmitting(true);
    const msg = t.whatsappMsg
      .replace('{departure}', formData.departure || 'Addis Ababa')
      .replace('{destination}', formData.destination || '[Destination]')
      .replace('{date}', formData.date || '[Date]')
      .replace('{passengers}', formData.passengers || '1');
    
    try {
      openWhatsApp(msg);
      setSubmitState('success');
      setSubmitMessage(statusText.success);
    } catch (error) {
      console.error('Error opening WhatsApp', error);
      setSubmitState('error');
      setSubmitMessage(statusText.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Short field labels, so two fields fit side by side on a phone.
  const short = ({
    en: { from: 'From', to: 'To', city: 'City', date: 'Date', passengers: 'Passengers' },
    ar: { from: 'من', to: 'إلى', city: 'المدينة', date: 'التاريخ', passengers: 'الركاب' },
    am: { from: 'መነሻ', to: 'መድረሻ', city: 'ከተማ', date: 'ቀን', passengers: 'መንገደኞች' },
    om: { from: "Ka'umsa", to: 'Gahumsa', city: 'Magaalaa', date: 'Guyyaa', passengers: 'Imaltoota' }
  } as const)[lang as 'en' | 'ar' | 'am' | 'om'];

  const airlinesLabel = {
    en: 'Airlines we book',
    ar: 'شركات الطيران التي نحجز عليها',
    am: 'የምንቆርጥባቸው አየር መንገዶች',
    om: 'Daandiiwwan xiyyaaraa nuti buukii goonu'
  }[lang as 'en' | 'ar' | 'am' | 'om'] ?? 'Airlines we book';

  const scrollToInquiry = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    requestAnimationFrame(() => {
      const firstInput = formRef.current?.querySelector<HTMLElement>('input, [data-airport-input]');
      firstInput?.focus?.();
    });
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden">

      <PageHero
        portraitImage="/services/ticketing-portrait.jpg"
        portraitClassName="-top-[25%] h-[125%]"
        image="/services/GAT11.jpg"
        alt="Darul Safar global air ticketing"
        title={t.title}
        subtitle={t.subtitle}
        imageClassName="object-[45%_center] md:object-center"
        primaryLabel={t.form.whatsappBtn}
        onPrimary={scrollToInquiry}
      />

      {/* Flight inquiry form */}
      <section
        id="flight-inquiry"
        ref={formRef}
        className="relative z-20 mx-auto -mt-10 w-full max-w-3xl scroll-mt-24 px-4 pb-14 md:-mt-14 md:px-8 md:pb-20"
      >
        <motion.div
          initial={{ opacity: 1, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[1.75rem] border border-white/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.08)] md:p-8"
        >

          <div className="relative z-10 mb-5">
            <h3 className="font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-4xl">
              {t.form.title}
            </h3>
          </div>

          <form onSubmit={handleWhatsApp} className="relative z-10 space-y-5">
            {submitState !== 'idle' && submitMessage && (
              <div
                className={`flex items-start gap-2 rounded-2xl border px-4 py-3 font-body text-sm ${
                  submitState === 'success'
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800'
                    : 'border-red-200 bg-red-50/80 text-red-700'
                }`}
              >
                {submitState === 'success' ? (
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{submitMessage}</span>
              </div>
            )}

            {/* Route: From → To on one line */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 md:gap-3">
              <AirportAutocomplete
                value={formData.departure}
                onChange={(value) => {
                  if (fieldErrors.departure) {
                    setFieldErrors((prev) => ({ ...prev, departure: '' }));
                  }
                  if (submitState !== 'idle') {
                    setSubmitState('idle');
                    setSubmitMessage('');
                  }
                  setFormData((prev) => ({ ...prev, departure: value }));
                }}
                placeholder="Addis Ababa"
                label={
                  <>
                    <PlaneTakeoff className="h-4 w-4 shrink-0" /> {short.from}
                  </>
                }
              />

              <span
                aria-hidden
                className="mb-[7px] flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
              >
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </span>

              <AirportAutocomplete
                align="end"
                value={formData.destination}
                onChange={(value) => {
                  if (fieldErrors.destination) {
                    setFieldErrors((prev) => ({ ...prev, destination: '' }));
                  }
                  if (submitState !== 'idle') {
                    setSubmitState('idle');
                    setSubmitMessage('');
                  }
                  setFormData((prev) => ({ ...prev, destination: value }));
                }}
                placeholder={short.city}
                label={
                  <>
                    <PlaneLanding className="h-4 w-4 shrink-0" /> {short.to}
                  </>
                }
              />
            </div>

            {/* Date and passengers on one line */}
            <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-700">
                  <Calendar className="h-4 w-4 shrink-0" /> {short.date}
                </label>
                <input
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  type="date"
                  className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-gray-900 transition focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
                {fieldErrors.date && <p className="font-body text-xs text-red-600">{fieldErrors.date}</p>}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-700">
                  <Users className="h-4 w-4 shrink-0" /> {short.passengers}
                </label>
                <input
                  name="passengers"
                  value={formData.passengers}
                  onChange={handleChange}
                  required
                  type="number"
                  min="1"
                  inputMode="numeric"
                  className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-gray-900 transition focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
                {fieldErrors.passengers && (
                  <p className="font-body text-xs text-red-600">{fieldErrors.passengers}</p>
                )}
              </div>
            </div>

            <div className="pt-1">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-8 font-black text-white hover:bg-emerald-800 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
              >
                <MessageCircle className="h-6 w-6" />
                {isSubmitting ? 'Loading...' : t.form.whatsappBtn}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </section>

      {/* Popular routes: tap one to fill in the destination */}
      <section className="mx-auto w-full max-w-3xl px-4 pb-14 md:px-8 md:pb-20">
        <h2 className="px-1 font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-4xl">
          {t.popularRoutes.title}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
          {[
            { city: t.popularRoutes.dubai, code: 'DXB' },
            { city: t.popularRoutes.jeddah, code: 'JED' },
            { city: t.popularRoutes.istanbul, code: 'IST' },
            { city: t.popularRoutes.london, code: 'LHR' }
          ].map((route, i) => (
            <button
              type="button"
              key={route.code}
              onClick={() => {
                setFormData((prev) => ({ ...prev, destination: route.city }));
                scrollToInquiry();
              }}
              className="relative overflow-hidden rounded-[1.5rem] border border-white/80 bg-white/80 p-4 text-center shadow-[0_18px_45px_rgba(15,23,42,0.06)] transition hover:bg-white active:scale-[0.97]"
            >
              {/* Dashed arc with a small plane flying along it. Each tile starts
                  a little later than the one before, so they do not move in step. */}
              <svg aria-hidden viewBox="0 0 100 44" className="h-10 w-full text-emerald-700" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path id={`route-arc-${route.code}`} d="M8 38C29 4 71 4 92 38" strokeDasharray="3 5" />
                <circle cx="8" cy="38" r="3" fill="currentColor" stroke="none" />
                <circle cx="92" cy="38" r="3" fill="currentColor" stroke="none" />
                {/* Hidden for visitors who ask their device to reduce motion */}
                <g className="text-emerald-900 motion-reduce:hidden" fill="currentColor" stroke="none" opacity="0">
                  <path d="M7 0L1.5-1.3L-2-6.5h-1.8L-2-1.3L-5.2-1L-6.3-3.2h-1.2L-6.8 0L-7.5 3.2h1.2L-5.2 1L-2 1.3L-3.8 6.5H-2L1.5 1.3Z" />
                  <animateMotion
                    dur="4.2s"
                    begin={`${i * 0.9}s`}
                    repeatCount="indefinite"
                    rotate="auto"
                    calcMode="linear"
                    keyPoints="0;1;1"
                    keyTimes="0;0.72;1"
                  >
                    <mpath href={`#route-arc-${route.code}`} />
                  </animateMotion>
                  <animate
                    attributeName="opacity"
                    dur="4.2s"
                    begin={`${i * 0.9}s`}
                    repeatCount="indefinite"
                    values="0;1;1;0;0"
                    keyTimes="0;0.08;0.66;0.76;1"
                  />
                </g>
              </svg>
              <p dir="ltr" className="mt-2 font-mono text-xs font-bold tracking-wide text-emerald-800">ADD → {route.code}</p>
              <p className="mt-0.5 text-[15px] font-black leading-tight text-slate-950">{route.city}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Airlines */}
      <section className="mx-auto w-full max-w-3xl px-4 pb-14 md:px-8 md:pb-20">
        <p className="px-1 text-sm font-bold text-slate-600">{airlinesLabel}</p>
        <div className="mt-3 grid grid-cols-4 gap-2 md:gap-4">
          {airlinePartners.map((partner) => (
            <a
              key={partner.name}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={partner.name}
              className="flex h-16 items-center justify-center rounded-2xl border border-white/80 bg-white/80 px-2 md:h-20 md:px-5"
            >
              <div className="relative h-8 w-full md:h-10">
                <Image src={partner.logo} alt={partner.name} fill className="object-contain" sizes="(max-width:768px) 22vw, 160px" />
              </div>
            </a>
          ))}
        </div>
      </section>

      <ContactPanel
        title={t.finalTitle}
        subtitle={t.finalSubtitle}
        primaryLabel={t.form.whatsappBtn}
        onPrimary={scrollToInquiry}
      />
    </div>
  );
}

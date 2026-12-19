"use client";

import React, { useState } from 'react';
import { Check, Droplets, RefreshCw, Footprints, Scissors, ChevronDown, FileText, Briefcase, Heart, Plane, Hotel, Bus, BookOpen } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { openWhatsApp } from '@/lib/site';
import SectionHeader from './ui/SectionHeader';
import PackageCard from './pilgrimage/PackageCard';
import PageHero from './ui/PageHero';
import ContactPanel from './ui/ContactPanel';

const translations = {
  en: {
    checklistTitle: "Cartographer's Essentials",
    checklistSubtitle: "Preparation Is The First Ritual",
    checklistDesc: "Ensure your physical journey is as seamless as your spiritual one. Our curated list covers the essentials for endurance and focus.",
    categories: {
      sacred: "Sacred Items",
      docs: "Travel Documents",
      comfort: "Comfort & Health"
    },
    items: {
      ihram: "Ihram Clothing (2 Sets)",
      soap: "Unscented Soap & Toiletries",
      passport: "Passport (6+ Months Validity)",
      visa: "Umrah Visa / Nusuk App",
      vax: "Vaccination Certificates",
      sandals: "Comfortable Walking Sandals",
      mat: "Lightweight Prayer Mat",
      meds: "Personal Medical Kit"
    }
  },
  ar: {
    checklistTitle: "أساسيات الرحلة",
    checklistSubtitle: "الاستعداد هو أول منسك",
    checklistDesc: "تأكد من أن رحلتك الجسدية سلسة مثل رحلتك الروحية. تغطي قائمتنا المنسقة الأساسيات للتحمل والتركيز.",
    categories: {
      sacred: "أشياء مقدسة",
      docs: "وثائق السفر",
      comfort: "الراحة والصحة"
    },
    items: {
      ihram: "ملابس الإحرام (طقمين)",
      soap: "صابون ومستلزمات غير معطرة",
      passport: "جواز سفر (صلاحية 6+ أشهر)",
      visa: "تأشيرة العمرة / تطبيق نسك",
      vax: "شهادات التطعيم",
      sandals: "صنادل مشي مريحة",
      mat: "سجادة صلاة خفيفة الوزن",
      meds: "مجموعة طبية شخصية"
    }
  },
  am: {
    checklistTitle: "አስፈላጊ ነገሮች",
    checklistSubtitle: "ዝግጅት የመጀመሪያው ስነ-ስርዓት ነው",
    checklistDesc: "አካላዊ ጉዞዎ ልክ እንደ መንፈሳዊ ጉዞዎ የተሳካ መሆኑን ያረጋግጡ። የእኛ ዝርዝር ለጽናት እና ትኩረት አስፈላጊ ነገሮችን ይሸፍናል።",
    categories: {
      sacred: "ቅዱስ ዕቃዎች",
      docs: "የጉዞ ሰነዶች",
      comfort: "ምቾት እና ጤና"
    },
    items: {
      ihram: "የኢህራም ልብስ (2 ስብስቦች)",
      soap: "ሽታ የሌለው ሳሙና እና የንጽህና መጠበቂያዎች",
      passport: "ፓስፖርት (6+ ወራት የሚያገለግል)",
      visa: "የዑምራ ቪዛ / ኑሱክ መተግበሪያ",
      vax: "የክትባት የምስክር ወረቀቶች",
      sandals: "ምቹ የመራመጃ ጫማዎች",
      mat: "ቀላል የጸሎት ምንጣፍ",
      meds: "የግል የህክምና እቃዎች"
    }
  },
  om: {
    checklistTitle: "Wantoota Barbaachisoo",
    checklistSubtitle: "Qophiin Sirna Jalqabaati",
    checklistDesc: "Imalli qaamaa keessan akkuma imala hafuuraa keessanii milkaa'aa ta'uu isaa mirkaneeffadhaa. Tarreen keenya wantoota jabaachuu fi xiyyeeffannaaf barbaachisan ni haguuga.",
    categories: {
      sacred: "Wantoota Qulqulluu",
      docs: "Sanadoota Imalaa",
      comfort: "Mijatummaa fi Fayyaa"
    },
    items: {
      ihram: "Uffata Ihraam (Tuuta 2)",
      soap: "Saamunaa Urgooftuu Hin Qabne",
      passport: "Paaspoortii (Ji'a 6+ Kan Tajaajilu)",
      visa: "Viizaa Umrah / Appii Nusuk",
      vax: "Waraqaa Ragaa Talaallii",
      sandals: "Kophee Deemsaaf Mijatu",
      mat: "Afaan Salaataa Salphaa",
      meds: "Qoricha Dhuunfaa"
    }
  }
};

export default function PilgrimagePage() {
  const { lang, t: globalT } = useLanguage();
  const pageT = globalT.pilgrimagePage;
  const t = translations[lang as keyof typeof translations] || translations.en;
  const [activeStep, setActiveStep] = useState<number | null>(1);
  const [activePackage, setActivePackage] = useState(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getIconForStep = (id: number) => {
    switch (id) {
      case 1:
        return <Droplets className="w-6 h-6" />;
      case 2:
        return <RefreshCw className="w-6 h-6" />;
      case 3:
        return <Footprints className="w-6 h-6" />;
      case 4:
        return <Scissors className="w-6 h-6" />;
      default:
        return <Check className="w-6 h-6" />;
    }
  };

  const steps = [
    { id: 1, ...pageT.steps.ihram },
    { id: 2, ...pageT.steps.tawaf },
    { id: 3, ...pageT.steps.sai },
    { id: 4, ...pageT.steps.halq }
  ];

  // Each package lists the same five things in the same order:
  // visa, flights, hotel, transport, and one extra.
  const packages = [
    { ...pageT.economyUmrah, icons: [FileText, Plane, Hotel, Bus, Droplets] },
    { ...pageT.premiumUmrah, icons: [FileText, Plane, Hotel, Bus, BookOpen] }
  ];

  const handleWhatsApp = (packageName: string) => {
    openWhatsApp(`Salam Darul Safar, I am interested in the ${packageName} package.`);
  };

  const checklistData = [
    {
      category: t.categories.sacred,
      icon: <Heart className="w-5 h-5" />,
      items: [
        { id: 'ihram', label: t.items.ihram },
        { id: 'soap', label: t.items.soap }
      ]
    },
    {
      category: t.categories.docs,
      icon: <FileText className="w-5 h-5" />,
      items: [
        { id: 'passport', label: t.items.passport },
        { id: 'visa', label: t.items.visa },
        { id: 'vax', label: t.items.vax }
      ]
    },
    {
      category: t.categories.comfort,
      icon: <Briefcase className="w-5 h-5" />,
      items: [
        { id: 'sandals', label: t.items.sandals },
        { id: 'mat', label: t.items.mat },
        { id: 'meds', label: t.items.meds }
      ]
    }
  ];

  const packedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="relative w-full min-h-screen overflow-hidden">

      <PageHero
        portraitImage="/pilgrimage-portrait.jpg"
        portraitClassName="-top-[15%] h-[115%]"
        image="/pilgrimage.jpg"
        alt="Darul Safar pilgrimage journey"
        title={pageT.title}
        subtitle={pageT.subtitle}
        imageClassName="object-[50%_30%] md:object-center"
        whatsappMessage="Salam Darul Safar, I would like to ask about Umrah."
      />

      {/* Packages: one card. On phones a switch picks the package; on wide
          screens both are shown side by side with a divider. */}
      <section className="mx-auto -mt-10 w-full max-w-7xl px-4 pb-16 md:-mt-14 md:px-8 md:pb-24">
        <SectionHeader title={pageT.packagesTitle} align="left" className="mb-5 px-1 md:mb-8" />

        <div className="rounded-[1.75rem] border border-white/80 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] md:p-8">
          <div role="tablist" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 md:hidden">
            {packages.map((pkg, i) => (
              <button
                key={pkg.title}
                type="button"
                role="tab"
                aria-selected={activePackage === i}
                onClick={() => setActivePackage(i)}
                className={`min-h-11 rounded-xl px-2 text-[15px] font-black leading-tight transition ${
                  activePackage === i ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                {pkg.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x md:divide-slate-200/80 rtl:md:divide-x-reverse">
            {packages.map((pkg, i) => (
              <PackageCard
                key={pkg.title}
                title={pkg.title}
                description={pkg.desc}
                inclusions={pkg.inclusions}
                icons={pkg.icons}
                ctaLabel={pageT.discussWhatsApp}
                onCtaClick={() => handleWhatsApp(pkg.title)}
                className={`${activePackage === i ? '' : 'hidden md:flex'} ${i === 0 ? 'md:pe-8' : 'md:ps-8'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Guide: the four steps of Umrah, joined by a dashed line */}
      <section className="mx-auto w-full max-w-3xl px-5 pb-16 md:px-8 md:pb-24">
        <SectionHeader title={pageT.guideTitle} subtitle={pageT.guideSubtitle} align="left" className="mb-7 md:mb-10" />

        <ol>
          {steps.map((step, i) => {
            const isActive = activeStep === step.id;
            return (
              <li key={step.id} className="relative flex gap-4 pb-5 last:pb-0">
                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-7 top-14 h-[calc(100%-3.5rem)] border-l-2 border-dashed border-emerald-700/25"
                  />
                )}
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-emerald-100">
                  {getIconForStep(step.id)}
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">
                    {step.id}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setActiveStep(isActive ? null : step.id)}
                    aria-expanded={isActive}
                    className="flex min-h-14 w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-lg font-black leading-tight tracking-tight text-slate-950">{step.title}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-emerald-700 transition-transform ${isActive ? 'rotate-180' : ''}`}
                      aria-hidden
                    />
                  </button>
                  {isActive && <p className="pb-2 text-[15px] leading-7 text-slate-600">{step.desc}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Packing checklist */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div className="px-1">
            <h2 className="text-balance font-serif text-[1.75rem] font-black leading-tight tracking-[-0.03em] text-slate-950 md:text-5xl">
              {t.checklistSubtitle}
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600 md:text-lg">{t.checklistDesc}</p>

            <div className="mt-5 flex items-center gap-4">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-700 transition-[width] duration-500"
                  style={{ width: `${(packedCount / 8) * 100}%` }}
                />
              </div>
              <span className="shrink-0 text-sm font-bold text-slate-700">
                {pageT.progressText.replace('{count}', String(packedCount))}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {checklistData.map((category, idx) => (
              <div
                key={idx}
                className="rounded-[1.75rem] border border-white/80 bg-white/80 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] md:p-6"
              >
                <h3 className="flex items-center gap-3 text-lg font-black tracking-tight text-slate-950">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                    {category.icon}
                  </span>
                  {category.category}
                </h3>
                <div className="mt-3 divide-y divide-slate-200/70">
                  {category.items.map((item) => {
                    const isChecked = checkedItems[item.id] || false;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => toggleItem(item.id)}
                        aria-pressed={isChecked}
                        className="flex min-h-12 w-full items-center gap-3 py-2 text-left"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                            isChecked ? 'bg-emerald-700 text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="h-4 w-4" aria-hidden />}
                        </span>
                        <span
                          className={`text-[15px] leading-6 ${
                            isChecked ? 'text-slate-400 line-through' : 'font-medium text-slate-700'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactPanel
        title={pageT.finalTitle}
        subtitle={pageT.finalSubtitle}
        whatsappMessage="Salam Darul Safar, I would like to ask about Umrah."
      />
    </div>
  );
}

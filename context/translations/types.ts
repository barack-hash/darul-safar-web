export type Lang = 'en' | 'ar' | 'am' | 'om';

export interface UiText {
  concierge: string;
  heroBar: string;
  learnMore: string;
  quickAccess: string;
  book: {
    title: string;
    intro: string;
    name: string;
    namePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    service: string;
    services: { Visa: string; Flight: string; Pilgrimage: string };
    send: string;
    saved: string;
    orCall: string;
    missing: string;
    invalidPhone: string;
    success: string;
    callFallback: string;
    close: string;
  };
  flight: {
    title: string;
    placeholder: string;
    search: string;
    loading: string;
    dashboard: string;
    notFound: string;
    tooMany: string;
    terminal: string;
    gate: string;
  };
  tools: {
    pill: string;
    title: string;
    subtitle: string;
    cta: string;
    tripPlanner: string;
    noActivity: string;
    flightSubtitle: string;
  };
}

export interface Translations {
  ui: UiText;
  nav: {
    home: string;
    pilgrimage: string;
    ticketing: string;
    visas: string;
    tools: string;
    solutions: string;
    services: string;
    staffSignIn: string;
  };
  hero: {
    tag: string;
    headline: string;
    subtitle: string;
    bookUmrah: string;
    globalTicketing: string;
    cta: string;
  };
  footer: {
    brandDesc: string;
    hq: string;
    location: string;
    quickLinks: string;
    legal: string;
    terms: string;
    privacy: string;
    stayConnected: string;
    newsletterDesc: string;
    emailPlaceholder: string;
    copyright: string;
  };
  services: {
    pilgrimage: string;
    pilgrimageDesc: string;
    ticketing: string;
    ticketingDesc: string;
    visas: string;
    visasDesc: string;
    tools: string;
    toolsDesc: string;
  };
  homePage: {
    serviceEyebrow: string;
    serviceStatement: string;
    valueCards: {
      guidance: { title: string; desc: string };
      coordination: { title: string; desc: string };
      pilgrimage: { title: string; desc: string };
    };
    cardLabel: string;
    cardNote: string;
  };
  toolsPage: {
    title: string;
    subtitle: string;
    amount: string;
    from: string;
    to: string;
    lastUpdated: string;
    commonPairs: string;
    loading: string;
    error: string;
    clock: {
      title: string;
      localTime: string;
      addisAbaba: string;
      riyadh: string;
      dubai: string;
    };
    planner: {
      title: string;
      itinerary: string;
      addDay: string;
      day: string;
      activity: string;
      location: string;
      budget: string;
      flights: string;
      accommodation: string;
      food: string;
      visas: string;
      totalBudget: string;
      estInEtb: string;
      currency: string;
      clearAll: string;
      activityDetails: string;
      locationNotes: string;
    };
  };
  pilgrimagePage: {
    title: string;
    subtitle: string;
    packagesTitle: string;
    economyUmrah: {
      title: string;
      desc: string;
      inclusions: string[];
    };
    premiumUmrah: {
      title: string;
      desc: string;
      inclusions: string[];
    };
    discussWhatsApp: string;
    heroCtaText: string;
    heroServicePill: string;
    packagesEyebrow: string;
    progressTitle: string;
    progressText: string;
    finalEyebrow: string;
    finalTitle: string;
    finalSubtitle: string;
    guideTitle: string;
    guideSubtitle: string;
    steps: {
      ihram: { title: string; desc: string; };
      tawaf: { title: string; desc: string; };
      sai: { title: string; desc: string; };
      halq: { title: string; desc: string; };
    };
  };
}

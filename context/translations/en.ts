import type { Translations } from './types';

const en: Translations = {
  nav: { home: "Home", pilgrimage: "Pilgrimage", ticketing: "Ticketing", visas: "Visas", tools: "Tools", solutions: "Solutions", services: "Services", staffSignIn: "Staff sign in" },
  hero: { 
    tag: "Darul Safar Travel & Trading", 
    headline: "Umrah, flights and visas, from Addis Ababa.", 
    subtitle: "Darul Safar Travel & Trading provides world-class travel solutions for pilgrimage, global ticketing, and specialized logistics.", 
    bookUmrah: "Book Umrah", 
    globalTicketing: "Global Ticketing",
    cta: "Book Now"
  },
  footer: {
    brandDesc: "Connecting horizons and facilitating global trading for the modern Ethiopian traveler.",
    hq: "Headquarters",
    location: "Addis Ababa, Ethiopia",
    quickLinks: "Quick Links",
    legal: "Legal",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    stayConnected: "Stay Connected",
    newsletterDesc: "Join our newsletter for the latest travel updates and trading tools.",
    emailPlaceholder: "Email Address",
    copyright: "© 2026 Darul Safar Travel & Trading. All rights reserved."
  },
  services: {
    pilgrimage: "Religious Pilgrimage",
    pilgrimageDesc: "Premium Umrah and Ziyarah tours to the holy cities with expert guidance.",
    ticketing: "Global Air Ticketing",
    ticketingDesc: "Seamless flight arrangements through our elite airline network. Best rates guaranteed.",
    visas: "Visa & Document Services",
    visasDesc: "Expert processing for work, tourist, medical, and education permits globally.",
    tools: "Specialized Travel",
    toolsDesc: "Advanced logistics for enterprise-scale travel and bespoke vacation planning."
  },
  homePage: {
    serviceEyebrow: "Travel services",
    serviceStatement: "From pilgrimage and visa preparation to global ticketing and travel logistics, Darul Safar helps Ethiopian travelers move with clarity, dignity, and confidence.",
    valueCards: {
      guidance: {
        title: "Premium guidance",
        desc: "A calmer process for travelers who want clarity before commitment."
      },
      coordination: {
        title: "Global coordination",
        desc: "Flights, routes, documents, and timing handled with a polished workflow."
      },
      pilgrimage: {
        title: "Pilgrimage care",
        desc: "Support designed around trust, preparation, and meaningful travel."
      }
    },
    cardLabel: "Curated service",
    cardNote: "Smooth, guided, premium."
  },
  toolsPage: {
    title: "Live Currency Converter",
    subtitle: "Real-time exchange rates for the global Ethiopian traveler.",
    amount: "Amount",
    from: "From",
    to: "To",
    lastUpdated: "Last Updated",
    commonPairs: "Quick Reference (to ETB)",
    loading: "Fetching live rates...",
    error: "Unable to load live rates.",
    clock: {
      title: "World Clock",
      localTime: "Local Time",
      addisAbaba: "Addis Ababa",
      riyadh: "Riyadh",
      dubai: "Dubai"
    },
    planner: {
      title: "Travel Planner",
      itinerary: "Itinerary Timeline",
      addDay: "Add Day",
      day: "Day",
      activity: "Activity",
      location: "Location",
      budget: "Smart Budget",
      flights: "Flights",
      accommodation: "Accommodation",
      food: "Food",
      visas: "Visas",
      totalBudget: "Total Budget",
      estInEtb: "Est. in ETB",
      currency: "Currency",
      clearAll: "Clear All",
      activityDetails: "Activity Details",
      locationNotes: "Location Notes"
    }
  },
  pilgrimagePage: {
    title: "The Sacred Journey",
    subtitle: "Embark on a spiritually enriching experience with our meticulously planned Umrah packages.",
    packagesTitle: "Our Packages",
    economyUmrah: {
      title: "Economy Umrah",
      desc: "A comfortable and affordable journey to the holy cities.",
      inclusions: ["Visa Processing", "Round-trip Flights", "3-Star Hotel (1km from Haram)", "Ground Transportation", "5L Zamzam Water"]
    },
    premiumUmrah: {
      title: "Premium Umrah",
      desc: "An exceptional, fully-guided Umrah experience with premium amenities.",
      inclusions: ["Umrah Visa Processing", "Direct Flights", "5-Star Hotel (Facing Haram)", "Private Ground Transportation", "Dedicated Scholar Guidance"]
    },
    discussWhatsApp: "Discuss on WhatsApp",
    heroCtaText: "Guided pilgrimage planning with visa, flight, hotel, and preparation support.",
    heroServicePill: "Umrah • Ziyarah",
    packagesEyebrow: "Sacred travel, carefully arranged",
    progressTitle: "Progress",
    progressText: "{count} of 8 items packed",
    finalEyebrow: "Begin with clarity",
    finalTitle: "Ready to plan your sacred journey?",
    finalSubtitle:
      "Share your travel window, group size, and preferred package. Darul Safar will help you understand the next step with calm, clear guidance.",
    guideTitle: "Pilgrim's Guide",
    guideSubtitle: "The simplified steps of Umrah.",
    steps: {
      ihram: { title: "1. Ihram", desc: "The sacred state of purity and intention. Pilgrims bathe, wear the Ihram garments, and recite the Talbiyah before crossing the Miqat." },
      tawaf: { title: "2. Tawaf", desc: "Circling the Kaaba seven times counter-clockwise, expressing devotion and unity with believers worldwide." },
      sai: { title: "3. Sa'i", desc: "Walking seven times between the hills of Safa and Marwah, honoring the faith and perseverance of Hajar." },
      halq: { title: "4. Halq / Taqsir", desc: "Shaving or trimming the hair, symbolizing humility, spiritual rebirth, and the completion of the Umrah rituals." }
    }
  },
  // Shared interface text: Book Now form, flight tracker, tools hero.
  ui: {
    "concierge": "Darul Safar concierge",
    "heroBar": "Talk to our office in Torhailoch on WhatsApp or by phone.",
    "learnMore": "Learn More",
    "quickAccess": "Quick access",
    "book": {
      "title": "Book Now",
      "intro": "Share your details and we will open WhatsApp with your request ready to send.",
      "name": "Name",
      "namePlaceholder": "Enter your full name",
      "phone": "Phone Number",
      "phonePlaceholder": "Enter your phone number",
      "service": "Service",
      "services": {
        "Visa": "Visa",
        "Flight": "Flight ticket",
        "Pilgrimage": "Umrah"
      },
      "send": "Send on WhatsApp",
      "saved": "We save your name and phone number so that we can answer you.",
      "orCall": "Or call",
      "missing": "Please complete your name and phone number.",
      "invalidPhone": "Please enter a valid phone number.",
      "success": "Thank you, {name}! WhatsApp has opened with your request. Press send there and our team will reply to you.",
      "callFallback": "WhatsApp did not open? Call",
      "close": "Close"
    },
    "flight": {
      "title": "Live Flight Tracker",
      "placeholder": "Flight Number (e.g., ET 500)",
      "search": "Search flight status",
      "loading": "Loading",
      "dashboard": "Visual Flight Dashboard",
      "notFound": "Flight not found or data unavailable.",
      "tooMany": "Too many searches. Please wait a minute and try again.",
      "terminal": "Terminal",
      "gate": "Gate"
    },
    "tools": {
      "pill": "Smart travel tools",
      "title": "Travel & Trading Tools",
      "subtitle": "Your digital concierge. Access real-time currency exchange rates, live flight tracking, and smart budget planning designed for the global traveler.",
      "cta": "Convert currencies, compare city times, plan budgets, and track flights from one calm dashboard.",
      "tripPlanner": "Trip planner",
      "noActivity": "No activity planned...",
      "flightSubtitle": "Real-time departure, arrival, and gate information."
    }
  }
};

export default en;

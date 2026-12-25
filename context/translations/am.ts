import type { Translations } from './types';

const am: Translations = {
  nav: { home: "ዋና ገፅ", pilgrimage: "ዑምራ", ticketing: "ትኬት", visas: "ቪዛ", tools: "መሳሪያዎች", solutions: "መፍትሄዎች", services: "አገልግሎቶች", staffSignIn: "የሰራተኞች መግቢያ" },
  hero: { 
    tag: "ዳሩል ሰፈር የጉዞ እና ንግድ", 
    headline: "ዑምራ፣ የአየር ትኬት እና ቪዛ፣ ከአዲስ አበባ።", 
    subtitle: "ዳሩል ሰፈር የጉዞ እና ንግድ ለዑምራ፣ ለአለም አቀፍ ትኬት እና ለልዩ ሎጂስቲክስ አለም አቀፍ ደረጃቸውን የጠበቁ የጉዞ መፍትሄዎችን ይሰጣል።", 
    bookUmrah: "ዑምራ ይመዝገቡ", 
    globalTicketing: "ዓለም አቀፍ ትኬት",
    cta: "አሁን ይመዝገቡ"
  },
  footer: {
    brandDesc: "ለዘመናዊው ኢትዮጵያዊ ተጓዥ አድማሶችን ማገናኘት እና ዓለም አቀፍ ንግድን ማመቻቸት።",
    hq: "ዋና መስሪያ ቤት",
    location: "አዲስ አበባ፣ ኢትዮጵያ",
    quickLinks: "ፈጣን አገናኞች",
    legal: "ህጋዊ",
    terms: "ውሎች እና ሁኔታዎች",
    privacy: "የግላዊነት መመሪያ",
    stayConnected: "ከእኛ ጋር ይገናኙ",
    newsletterDesc: "ለአዳዲስ የጉዞ መረጃዎች እና የንግድ መሳሪያዎች የዜና መጽሔታችንን ይቀላቀሉ።",
    emailPlaceholder: "የኢሜይል አድራሻ",
    copyright: "© 2026 ዳሩል ሰፈር የጉዞ እና ንግድ። መብቱ በህግ የተጠበቀ ነው።"
  },
  services: {
    pilgrimage: "የሃይማኖት ጉዞ",
    pilgrimageDesc: "ፕሪሚየም ዑምራ እና ዚያራ ጉብኝቶች ወደ ቅዱሳን ከተሞች ከባለሙያ መመሪያ ጋር።",
    ticketing: "ዓለም አቀፍ የአየር ትኬት",
    ticketingDesc: "በእኛ ምርጥ የአየር መንገድ አውታረ መረብ በኩል እንከን የለሽ የበረራ ዝግጅቶች። ምርጥ ዋጋዎች የተረጋገጡ ናቸው።",
    visas: "የቪዛ እና የሰነድ አገልግሎቶች",
    visasDesc: "ለስራ፣ ለቱሪስት፣ ለህክምና እና ለትምህርት ፈቃዶች በዓለም አቀፍ ደረጃ የባለሙያ ሂደት።",
    tools: "ልዩ የጉዞ አገልግሎት",
    toolsDesc: "ለድርጅት ደረጃ ጉዞ እና ለተበጀ የእረፍት ጊዜ እቅድ የላቀ ሎጂስቲክስ።"
  },
  homePage: {
    serviceEyebrow: "የጉዞ አገልግሎቶች",
    serviceStatement: "ዳሩል ሰፈር ከዑምራ ዝግጅት እስከ ቪዛ፣ የአየር ትኬትና የጉዞ አቀናበር ድረስ ኢትዮጵያውያን ተጓዦች በግልጽነት፣ በክብርና በመተማመን እንዲጓዙ ያግዛል።",
    valueCards: {
      guidance: {
        title: "የባለሙያ መመሪያ",
        desc: "ከውሳኔ በፊት ግልጽነትን ለሚፈልጉ ተጓዦች የተረጋጋ ሂደት።"
      },
      coordination: {
        title: "ዓለም አቀፍ አቀናበር",
        desc: "በረራ፣ መንገድ፣ ሰነድና የጊዜ አቀናበር በተደራጀ ሂደት።"
      },
      pilgrimage: {
        title: "የዑምራ እንክብካቤ",
        desc: "በመተማመን፣ በዝግጅትና በትርጉም የተመሠረተ ድጋፍ።"
      }
    },
    cardLabel: "የተመረጠ አገልግሎት",
    cardNote: "ቀላል፣ የተመራ፣ ፕሪሚየም።"
  },
  toolsPage: {
    title: "የቀጥታ ምንዛሬ መቀየሪያ",
    subtitle: "ለዓለም አቀፍ ኢትዮጵያዊ ተጓዥ የእውነተኛ ጊዜ የምንዛሬ ተመኖች።",
    amount: "መጠን",
    from: "ከ",
    to: "ወደ",
    lastUpdated: "ለመጨረሻ ጊዜ የዘመነው",
    commonPairs: "ፈጣን ማጣቀሻ (ወደ ብር)",
    loading: "የቀጥታ ተመኖችን በማምጣት ላይ...",
    error: "የቀጥታ ተመኖችን መጫን አልተቻለም።",
    clock: {
      title: "የዓለም ሰዓት",
      localTime: "የአካባቢ ሰዓት",
      addisAbaba: "አዲስ አበባ",
      riyadh: "ሪያድ",
      dubai: "ዱባይ"
    },
    planner: {
      title: "የጉዞ እቅድ አውጪ",
      itinerary: "የጉዞ የጊዜ ሰሌዳ",
      addDay: "ቀን ያክሉ",
      day: "ቀን",
      activity: "እንቅስቃሴ",
      location: "ቦታ",
      budget: "ስማርት በጀት",
      flights: "በረራዎች",
      accommodation: "ማረፊያ",
      food: "ምግብ",
      visas: "ቪዛዎች",
      totalBudget: "አጠቃላይ በጀት",
      estInEtb: "በብር ግምት",
      currency: "ምንዛሬ",
      clearAll: "ሁሉንም አጽዳ",
      activityDetails: "የእንቅስቃሴ ዝርዝሮች",
      locationNotes: "የቦታ ማስታወሻዎች"
    }
  },
  pilgrimagePage: {
    title: "ቅዱስ ጉዞ",
    subtitle: "በጥንቃቄ ከተዘጋጁት የዑምራ ፓኬጆቻችን ጋር በመንፈሳዊ የበለጸገ ተሞክሮ ይጀምሩ።",
    packagesTitle: "የእኛ ፓኬጆች",
    economyUmrah: {
      title: "ኢኮኖሚ ዑምራ",
      desc: "ወደ ቅዱሳን ከተሞች ምቹ እና ተመጣጣኝ ጉዞ።",
      inclusions: ["የቪዛ ሂደት", "የደርሶ መልስ በረራዎች", "ባለ 3-ኮከብ ሆቴል (ከሐረም 1 ኪ.ሜ)", "የየብስ ትራንስፖርት", "5 ሊትር የዘምዘም ውሃ"]
    },
    premiumUmrah: {
      title: "ፕሪሚየም ዑምራ",
      desc: "ልዩ እና ሙሉ በሙሉ የተመራ የዑምራ ተሞክሮ ከፕሪሚየም አገልግሎቶች ጋር።",
      inclusions: ["የዑምራ ቪዛ ሂደት", "ቀጥታ በረራዎች", "ባለ 5-ኮከብ ሆቴል (ሐረምን የሚመለከት)", "የግል የየብስ ትራንስፖርት", "የተሰጠ የሊቃውንት መመሪያ"]
    },
    discussWhatsApp: "በዋትስአፕ ያነጋግሩን",
    heroCtaText: "ከቪዛ፣ በረራ፣ ሆቴል እና የጉዞ ዝግጅት ድጋፍ ጋር የተመራ የዑምራ እቅድ።",
    heroServicePill: "ዑምራ • ዚያራ",
    packagesEyebrow: "በጥንቃቄ የተዘጋጀ ቅዱስ ጉዞ",
    progressTitle: "ሂደት",
    progressText: "ከ8 እቃዎች {count} ተዘጋጅተዋል",
    finalEyebrow: "በግልጽነት ይጀምሩ",
    finalTitle: "ቅዱስ ጉዞዎን ለማቀድ ዝግጁ ነዎት?",
    finalSubtitle:
      "የጉዞ ጊዜዎን፣ የቡድን ብዛትዎን እና የሚመርጡትን ፓኬጅ ያጋሩን። ዳሩል ሰፈር ቀጣዩን እርምጃ በግልጽና በተረጋጋ መመሪያ እንዲረዱ ይረዳዎታል።",
    guideTitle: "የተጓዥ መመሪያ",
    guideSubtitle: "ቀላል የዑምራ ደረጃዎች።",
    steps: {
      ihram: { title: "1. ኢህራም", desc: "የንጽህና እና የኒያ (ዓላማ) ቅዱስ ሁኔታ። ተጓዦች ይታጠባሉ፣ የኢህራም ልብሶችን ይለብሳሉ፣ እና ሚቃትን ከማለፋቸው በፊት ተልቢያን ይላሉ።" },
      tawaf: { title: "2. ጠዋፍ", desc: "በካዕባ ዙሪያ ሰባት ጊዜ በተቃራኒ ሰዓት አቅጣጫ መዞር፣ በዓለም ዙሪያ ካሉ አማኞች ጋር ያለውን ፍቅር እና አንድነት መግለጽ።" },
      sai: { title: "3. ሰዕይ", desc: "በሶፋ እና መርዋ ኮረብታዎች መካከል ሰባት ጊዜ መመላለስ፣ የሀጀርን እምነት እና ጽናት ማክበር።" },
      halq: { title: "4. ሐልቅ / ተቅሲር", desc: "ፀጉርን መላጨት ወይም ማሳጠር፣ ትህትናን፣ መንፈሳዊ ዳግም ልደትን እና የዑምራ ስነ-ስርዓቶችን ማጠናቀቅን ያመለክታል።" }
    }
  },
  // Shared interface text: Book Now form, flight tracker, tools hero.
  ui: {
    "concierge": "የዳሩል ሰፈር አገልግሎት",
    "heroBar": "በዋትስአፕ ወይም በስልክ ከጦር ኃይሎች ቢሮአችን ጋር ይነጋገሩ።",
    "learnMore": "ተጨማሪ ይወቁ",
    "quickAccess": "ፈጣን መዳረሻ",
    "book": {
      "title": "አሁን ይያዙ",
      "intro": "ዝርዝርዎን ያስገቡ፤ ጥያቄዎ ለመላክ ዝግጁ ሆኖ ዋትስአፕ እንከፍትልዎታለን።",
      "name": "ስም",
      "namePlaceholder": "ሙሉ ስምዎን ያስገቡ",
      "phone": "ስልክ ቁጥር",
      "phonePlaceholder": "ስልክ ቁጥርዎን ያስገቡ",
      "service": "አገልግሎት",
      "services": {
        "Visa": "ቪዛ",
        "Flight": "የበረራ ትኬት",
        "Pilgrimage": "ዑምራ"
      },
      "send": "በዋትስአፕ ይላኩ",
      "saved": "መልስ ለመስጠት ስምዎን እና ስልክ ቁጥርዎን እናስቀምጣለን።",
      "orCall": "ወይም ይደውሉ",
      "missing": "እባክዎ ስምዎን እና ስልክ ቁጥርዎን ያስገቡ።",
      "invalidPhone": "እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ።",
      "success": "እናመሰግናለን {name}! ዋትስአፕ ከጥያቄዎ ጋር ተከፍቷል። እዚያ «ላክ» የሚለውን ይጫኑ፤ ቡድናችን ይመልስልዎታል።",
      "callFallback": "ዋትስአፕ አልተከፈተም? ይደውሉ",
      "close": "ዝጋ"
    },
    "flight": {
      "title": "የቀጥታ በረራ መከታተያ",
      "placeholder": "የበረራ ቁጥር (ለምሳሌ ET 500)",
      "search": "የበረራ ሁኔታ ይፈልጉ",
      "loading": "በመጫን ላይ",
      "dashboard": "የበረራ ዳሽቦርድ",
      "notFound": "በረራው አልተገኘም ወይም መረጃ የለም።",
      "tooMany": "ብዙ ፍለጋዎች ተደርገዋል። እባክዎ አንድ ደቂቃ ጠብቀው ዳግም ይሞክሩ።",
      "terminal": "ተርሚናል",
      "gate": "በር"
    },
    "tools": {
      "pill": "ብልህ የጉዞ መሳሪያዎች",
      "title": "የጉዞ እና ንግድ መሳሪያዎች",
      "subtitle": "የእርስዎ ዲጂታል ረዳት። የወቅቱ የምንዛሪ ተመን፣ የቀጥታ በረራ ክትትል እና ብልህ የበጀት እቅድ ለአለም አቀፍ ተጓዥ።",
      "cta": "ምንዛሪ ይቀይሩ፣ የከተሞችን ሰዓት ያነጻጽሩ፣ በጀት ያቅዱ እና በረራዎችን ከአንድ ቦታ ይከታተሉ።",
      "tripPlanner": "የጉዞ እቅድ",
      "noActivity": "የታቀደ እንቅስቃሴ የለም...",
      "flightSubtitle": "የመነሻ፣ የመድረሻ እና የበር መረጃ በቀጥታ።"
    }
  }
};

export default am;

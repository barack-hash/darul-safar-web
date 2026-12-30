import type { Lang } from '@/context/LanguageContext';
import type { Education, Problem } from '@/lib/careers/rules';

type CareersTexts = {
  title: string;
  sub: string;
  open: string;
  upcoming: string;
  see: string;
  none: { title: string; text: string };
  apply: string;
  all: string;
  know: string;
  gone: { title: string; text: string; button: string };
  closed: { title: string; text: string };
  /** First line of the WhatsApp message */
  say: string;
  sayAbout: string;
  form: {
    title: string;
    lead: string;
    optional: string;
    you: string;
    work: string;
    papers: string;
    name: string;
    phone: string;
    telegram: string;
    email: string;
    emailUse: string;
    area: string;
    areaHint: string;
    role: string;
    choose: string;
    education: string;
    levels: Record<Education, string>;
    experience: string;
    experienceHint: string;
    why: string;
    whyHint: string;
    cv: string;
    cvHint: string;
    cvPick: string;
    cvOther: string;
    cvSmaller: string;
    noId: string;
    links: string;
    linksHint: string;
    use: string;
    useMore: string;
    send: string;
    sending: string;
    sendingCv: string;
  };
  errors: Record<Problem, string>;
  failed: { title: string; text: string; again: string };
  received: { title: string; text: string; /** It is not sent yet when this is read, so never say that it was. */ email: string; home: string };
};

/** Words of the Careers pages. Drafts: the owner approves all public wording. The words of each job are in lib/jobs.ts. */
export const CAREERS_TEXTS: Record<Lang, CareersTexts> = {
  en: {
    title: 'Work with us',
    sub: 'We are a travel office in Addis Ababa. Choose a job and apply from your phone.',
    open: 'Open jobs',
    upcoming: 'Upcoming roles',
    see: 'See the job and apply',
    none: { title: 'There is no open job now', text: 'Please look again later.' },
    apply: 'Apply for this job',
    all: 'All jobs',
    know: 'Good to know',
    gone: { title: 'This job is not open now', text: 'Maybe it is filled, or the link is old. See which jobs are open.', button: 'See open jobs' },
    closed: { title: 'We cannot take applications here right now', text: 'Write to us on WhatsApp or call us, and tell us which job you want.' },
    say: 'Salam Darul Safar, I would like to apply for this job: {job}.',
    sayAbout: 'Salam Darul Safar, I would like to ask about a job.',
    form: {
      title: 'Your application',
      lead: 'Have your CV ready: a file or a clear photo.',
      optional: 'optional',
      you: 'About you',
      work: 'About the job',
      papers: 'Your CV',
      name: 'Full name',
      phone: 'Phone number',
      telegram: 'Telegram username',
      email: 'Email',
      emailUse: 'We will send a confirmation to this address.',
      area: 'Where do you live?',
      areaHint: 'Your part of the city, or your town.',
      role: 'Job',
      choose: 'Choose',
      education: 'Education',
      levels: { school: 'Secondary school', college: 'College certificate or diploma', student: 'I am still studying', bachelor: 'Bachelor’s degree', master: 'Master’s degree or higher', other: 'Something else' },
      experience: 'Work experience',
      experienceHint: 'Where did you work, and what did you do?',
      why: 'Why you?',
      whyHint: 'Two or three sentences are enough.',
      cv: 'CV',
      cvHint: 'PDF, Word or a photo, 5 MB at most.',
      cvPick: 'Choose a file or photo',
      cvOther: 'Choose another',
      cvSmaller: 'We made the photo smaller, so it sends faster.',
      noId: 'We do not need your passport or ID. Please do not send a copy.',
      links: 'Links to your social media pages',
      linksHint: 'One link on each line, 3 at most.',
      use: 'We use your details only for hiring.',
      useMore: 'How we use your details',
      send: 'Send my application',
      sending: 'Sending…',
      sendingCv: 'Sending your CV: {n}%',
    },
    errors: {
      name: 'Write your full name.',
      phone: 'Check the phone number. It needs at least 8 digits.',
      telegram: 'Check the username. It looks like @abebe_12.',
      email: 'Check the email. It looks like name@example.com.',
      area: 'Write where you live.',
      role: 'Choose the job you want.',
      education: 'Choose your education.',
      experience: 'This text is too long. Make it shorter.',
      why: 'Write why you want this job.',
      links: 'Check the links. Write whole addresses, one on each line, 3 at most.',
      cv: 'Add your CV: a PDF, a Word file or a photo.',
      cvBig: 'This file is larger than 5 MB. Choose a smaller file, or take a photo of your CV.',
      cvType: 'We cannot open this kind of file. Choose a PDF, a Word file or a photo (JPG or PNG).',
      cvLost: 'Your CV did not arrive. Press send again.',
    },
    failed: { title: 'Your application was not sent', text: 'What you wrote is still here. Check your internet and send it again, or reach us another way.', again: 'Send again' },
    received: { title: 'We received your application', text: 'Thank you. Our team will read it. If we want to talk with you, we will contact you.', email: 'A confirmation is coming to your email. It may take a few minutes. If you do not see it, look in your spam folder too.', home: 'Go to the home page' },
  },

  am: {
    title: 'ከእኛ ጋር ይስሩ',
    sub: 'አዲስ አበባ የምንገኝ የጉዞ ወኪል ነን። ስራ ይምረጡ እና ከስልክዎ ያመልክቱ።',
    open: 'ክፍት የስራ ቦታዎች',
    upcoming: 'ወደፊት የሚከፈቱ ስራዎች',
    see: 'ስራውን ይመልከቱ እና ያመልክቱ',
    none: { title: 'አሁን ክፍት የስራ ቦታ የለም', text: 'እባክዎ ቆይተው እንደገና ይመልከቱ።' },
    apply: 'ለዚህ ስራ ያመልክቱ',
    all: 'ሁሉም ስራዎች',
    know: 'ማወቅ የሚገባዎት',
    gone: { title: 'ይህ ስራ አሁን ክፍት አይደለም', text: 'ምናልባት ሰው ተቀጥሮበታል ወይም ሊንኩ የቆየ ነው። የትኞቹ ስራዎች ክፍት እንደሆኑ ይመልከቱ።', button: 'ክፍት ስራዎችን ይመልከቱ' },
    closed: { title: 'አሁን እዚህ ማመልከቻ መቀበል አንችልም', text: 'በዋትስአፕ ይጻፉልን ወይም ይደውሉልን፤ የትኛውን ስራ እንደሚፈልጉ ይንገሩን።' },
    say: 'ሰላም ዳሩል ሰፈር፣ ለዚህ ስራ ማመልከት እፈልጋለሁ፦ {job}።',
    sayAbout: 'ሰላም ዳሩል ሰፈር፣ ስለ ስራ መጠየቅ እፈልጋለሁ።',
    form: {
      title: 'ማመልከቻዎ',
      lead: 'ሲቪዎን ያዘጋጁ፦ ፋይል ወይም ግልጽ ፎቶ።',
      optional: 'ግዴታ አይደለም',
      you: 'ስለ እርስዎ',
      work: 'ስለ ስራው',
      papers: 'ሲቪዎ',
      name: 'ሙሉ ስም',
      phone: 'ስልክ ቁጥር',
      telegram: 'የቴሌግራም ስም (username)',
      email: 'ኢሜይል',
      emailUse: 'ማረጋገጫ ወደዚህ አድራሻ እንልካለን።',
      area: 'የት ይኖራሉ?',
      areaHint: 'ሰፈርዎ ወይም ከተማዎ።',
      role: 'ስራ',
      choose: 'ይምረጡ',
      education: 'ትምህርት',
      levels: { school: 'ሁለተኛ ደረጃ ትምህርት', college: 'የኮሌጅ ሰርተፊኬት ወይም ዲፕሎማ', student: 'አሁንም እየተማርኩ ነው', bachelor: 'የመጀመሪያ ዲግሪ', master: 'ማስተርስ ወይም ከዚያ በላይ', other: 'ሌላ' },
      experience: 'የስራ ልምድ',
      experienceHint: 'የት ሰሩ? ምን ይሰሩ ነበር?',
      why: 'ለምን እርስዎ?',
      whyHint: 'ሁለት ወይም ሦስት ዓረፍተ ነገር ይበቃል።',
      cv: 'ሲቪ',
      cvHint: 'PDF፣ Word ወይም ፎቶ፤ ቢበዛ 5 MB።',
      cvPick: 'ፋይል ወይም ፎቶ ይምረጡ',
      cvOther: 'ሌላ ይምረጡ',
      cvSmaller: 'በፍጥነት እንዲላክ ፎቶውን አሳንሰነዋል።',
      noId: 'ፓስፖርት ወይም መታወቂያ አያስፈልገንም። እባክዎ ኮፒ አይላኩ።',
      links: 'የማህበራዊ ሚዲያ ገጾችዎ ሊንኮች',
      linksHint: 'በእያንዳንዱ መስመር አንድ ሊንክ፤ ቢበዛ 3።',
      use: 'መረጃዎን የምንጠቀመው ለቅጥር ብቻ ነው።',
      useMore: 'መረጃዎን እንዴት እንደምንጠቀም',
      send: 'ማመልከቻዬን ላክ',
      sending: 'እየተላከ ነው…',
      sendingCv: 'ሲቪዎ እየተላከ ነው፦ {n}%',
    },
    errors: {
      name: 'ሙሉ ስምዎን ይጻፉ።',
      phone: 'ስልክ ቁጥሩን ያረጋግጡ። ቢያንስ 8 አሃዝ ያስፈልጋል።',
      telegram: 'የቴሌግራም ስሙን ያረጋግጡ። ምሳሌ፦ @abebe_12',
      email: 'ኢሜይሉን ያረጋግጡ። ምሳሌ፦ name@example.com',
      area: 'የት እንደሚኖሩ ይጻፉ።',
      role: 'የሚፈልጉትን ስራ ይምረጡ።',
      education: 'የትምህርት ደረጃዎን ይምረጡ።',
      experience: 'ጽሑፉ በጣም ረጅም ነው። ያሳጥሩት።',
      why: 'ይህን ስራ ለምን እንደሚፈልጉ ይጻፉ።',
      links: 'ሊንኮቹን ያረጋግጡ። ሙሉ አድራሻ ይጻፉ፤ በእያንዳንዱ መስመር አንድ፣ ቢበዛ 3።',
      cv: 'ሲቪዎን ያስገቡ፦ PDF፣ Word ወይም ፎቶ።',
      cvBig: 'ይህ ፋይል ከ5 MB ይበልጣል። ትንሽ ፋይል ይምረጡ ወይም ሲቪዎን ፎቶ ያንሱ።',
      cvType: 'እንዲህ ያለ ፋይል መክፈት አንችልም። PDF፣ Word ወይም ፎቶ (JPG ወይም PNG) ይምረጡ።',
      cvLost: 'ሲቪዎ አልደረሰንም። እንደገና «ላክ» የሚለውን ይጫኑ።',
    },
    failed: { title: 'ማመልከቻዎ አልተላከም', text: 'የጻፉት አሁንም እዚህ አለ። ኢንተርኔትዎን ያረጋግጡና እንደገና ይላኩ፤ ወይም በሌላ መንገድ ያግኙን።', again: 'እንደገና ላክ' },
    received: { title: 'ማመልከቻዎ ደርሶናል', text: 'እናመሰግናለን። ቡድናችን ያነበዋል። ልናነጋግርዎ ከፈለግን እናገኝዎታለን።', email: 'ማረጋገጫ በኢሜይልዎ ይመጣል። ጥቂት ደቂቃዎች ሊወስድ ይችላል። ካላዩት በስፓም (spam) ፎልደር ውስጥም ይመልከቱ።', home: 'ወደ ዋናው ገጽ ይሂዱ' },
  },

  om: {
    title: 'Nu waliin hojjedhaa',
    sub: 'Nuti waajjira imalaa Finfinnee keessa jiruudha. Hojii filadhaatii bilbila keessaniin iyyadhaa.',
    open: 'Hojiiwwan banaa',
    upcoming: 'Hojiiwwan gara fuulduraa',
    see: 'Hojicha ilaalaatii iyyadhaa',
    none: { title: 'Amma hojiin banaan hin jiru', text: 'Maaloo booda deebi’aatii ilaalaa.' },
    apply: 'Hojii kanaaf iyyadhaa',
    all: 'Hojiiwwan hunda',
    know: 'Waan beekuu qabdan',
    gone: { title: 'Hojiin kun amma banaa miti', text: 'Tarii namni qacarameera, yookaan liinkiin kun moofaadha. Hojiiwwan banaa ta’an ilaalaa.', button: 'Hojiiwwan banaa ilaalaa' },
    closed: { title: 'Amma asitti iyyannoo fudhachuu hin dandeenyu', text: 'WhatsApp irratti nuuf barreessaa yookaan bilbilaa. Hojii kam akka barbaaddan nutti himaa.' },
    say: 'Salaam Darul Safar, hojii kanaaf iyyachuu barbaada: {job}.',
    sayAbout: 'Salaam Darul Safar, waa’ee hojii gaafachuu barbaada.',
    form: {
      title: 'Iyyannoo keessan',
      lead: 'CV keessan qopheessaa: faayilii yookaan suuraa ifa ta’e.',
      optional: 'dirqama miti',
      you: 'Waa’ee keessan',
      work: 'Waa’ee hojichaa',
      papers: 'CV keessan',
      name: 'Maqaa guutuu',
      phone: 'Lakkoofsa bilbilaa',
      telegram: 'Maqaa Telegram (username)',
      email: 'Imeelii',
      emailUse: 'Mirkaneessa gara teessoo kanaatti ni ergina.',
      area: 'Eessa jiraattu?',
      areaHint: 'Naannoo keessan yookaan magaalaa keessan.',
      role: 'Hojii',
      choose: 'Filadhaa',
      education: 'Barnoota',
      levels: { school: 'Barnoota sadarkaa lammaffaa', college: 'Ragaa yookaan dippiloomaa kolleejjii', student: 'Ammas barachaan jira', bachelor: 'Digrii jalqabaa', master: 'Maastersii yookaan isaa ol', other: 'Kan biraa' },
      experience: 'Muuxannoo hojii',
      experienceHint: 'Eessa hojjettan? Maal hojjechaa turtan?',
      why: 'Maaliif isin?',
      whyHint: 'Himni lama yookaan sadii ni ga’a.',
      cv: 'CV',
      cvHint: 'PDF, Word yookaan suuraa, yoo baay’ate 5 MB.',
      cvPick: 'Faayilii yookaan suuraa filadhaa',
      cvOther: 'Kan biraa filadhaa',
      cvSmaller: 'Akka saffisaan ergamuuf suuraa xiqqeessineerra.',
      noId: 'Paaspoortii yookaan waraqaan eenyummaa nu hin barbaachisu. Maaloo garagalcha hin erginaa.',
      links: 'Liinkii fuula miidiyaa hawaasaa keessanii',
      linksHint: 'Sarara tokko irratti liinkii tokko, yoo baay’ate 3.',
      use: 'Odeeffannoo keessan qacarrii qofaaf fayyadamna.',
      useMore: 'Odeeffannoo keessan akkamitti akka fayyadamnu',
      send: 'Iyyannoo koo ergi',
      sending: 'Ergamaa jira…',
      sendingCv: 'CV keessan ergamaa jira: {n}%',
    },
    errors: {
      name: 'Maqaa keessan guutuu barreessaa.',
      phone: 'Lakkoofsa bilbilaa ilaalaa. Yoo xiqqaate lakkoofsa 8 barbaada.',
      telegram: 'Maqaa Telegram ilaalaa. Fakkeenya: @abebe_12',
      email: 'Imeelii ilaalaa. Fakkeenya: name@example.com',
      area: 'Eessa akka jiraattan barreessaa.',
      role: 'Hojii barbaaddan filadhaa.',
      education: 'Sadarkaa barnootaa keessan filadhaa.',
      experience: 'Barreeffamni kun baay’ee dheeraadha. Gabaabsaa.',
      why: 'Hojii kana maaliif akka barbaaddan barreessaa.',
      links: 'Liinkiiwwan ilaalaa. Teessoo guutuu barreessaa, sarara tokko irratti tokko, yoo baay’ate 3.',
      cv: 'CV keessan galchaa: PDF, faayilii Word yookaan suuraa.',
      cvBig: 'Faayiliin kun 5 MB caala. Faayilii xiqqaa filadhaa, yookaan CV keessan suuraa kaasaa.',
      cvType: 'Faayilii gosa kanaa banuu hin dandeenyu. PDF, faayilii Word yookaan suuraa (JPG yookaan PNG) filadhaa.',
      cvLost: 'CV keessan nu hin geenye. Irra deebi’aatii “ergi” tuqaa.',
    },
    failed: { title: 'Iyyannoon keessan hin ergamne', text: 'Wanti barreessitan ammas as jira. Interneetii keessan ilaalaatii irra deebi’aa ergaa, yookaan karaa biraa nu qunnamaa.', again: 'Irra deebi’ii ergi' },
    received: { title: 'Iyyannoon keessan nu gaheera', text: 'Galatoomaa. Gareen keenya ni dubbisa. Yoo isin haasofsiisuu barbaanne isin qunnamna.', email: 'Mirkaneessi imeelii keessaniin ni dhufa. Daqiiqaa muraasa fudhachuu danda’a. Yoo argachuu baattan, galmee spam keessas ilaalaa.', home: 'Gara fuula jalqabaa deemaa' },
  },

  ar: {
    title: 'اعمل معنا',
    sub: 'نحن مكتب سفر في أديس أبابا. اختر وظيفة وقدّم طلبك من هاتفك.',
    open: 'الوظائف المتاحة',
    upcoming: 'وظائف قادمة',
    see: 'شاهد الوظيفة وقدّم طلبك',
    none: { title: 'لا توجد وظيفة متاحة الآن', text: 'يرجى العودة لاحقًا.' },
    apply: 'قدّم على هذه الوظيفة',
    all: 'كل الوظائف',
    know: 'من الجيد أن تعرف',
    gone: { title: 'هذه الوظيفة غير متاحة الآن', text: 'ربما شُغلت الوظيفة أو أن الرابط قديم. شاهد الوظائف المتاحة.', button: 'شاهد الوظائف المتاحة' },
    closed: { title: 'لا يمكننا استقبال الطلبات هنا الآن', text: 'راسلنا على واتساب أو اتصل بنا، وأخبرنا بالوظيفة التي تريدها.' },
    say: 'السلام عليكم دار السفر، أود التقدم لهذه الوظيفة: {job}.',
    sayAbout: 'السلام عليكم دار السفر، أود أن أسأل عن وظيفة.',
    form: {
      title: 'طلبك',
      lead: 'جهّز سيرتك الذاتية: ملف أو صورة واضحة.',
      optional: 'اختياري',
      you: 'عنك',
      work: 'عن الوظيفة',
      papers: 'سيرتك الذاتية',
      name: 'الاسم الكامل',
      phone: 'رقم الهاتف',
      telegram: 'اسم المستخدم في تيليجرام',
      email: 'البريد الإلكتروني',
      emailUse: 'سنرسل تأكيدًا إلى هذا العنوان.',
      area: 'أين تسكن؟',
      areaHint: 'الحي أو المدينة.',
      role: 'الوظيفة',
      choose: 'اختر',
      education: 'التعليم',
      levels: { school: 'الثانوية', college: 'شهادة أو دبلوم من كلية', student: 'ما زلت أدرس', bachelor: 'بكالوريوس', master: 'ماجستير أو أعلى', other: 'غير ذلك' },
      experience: 'الخبرة العملية',
      experienceHint: 'أين عملت، وماذا كان عملك؟',
      why: 'لماذا أنت؟',
      whyHint: 'تكفي جملتان أو ثلاث.',
      cv: 'السيرة الذاتية',
      cvHint: 'ملف PDF أو Word أو صورة، بحد أقصى 5 MB.',
      cvPick: 'اختر ملفًا أو صورة',
      cvOther: 'اختر غيره',
      cvSmaller: 'صغّرنا الصورة لتُرسل أسرع.',
      noId: 'لا نحتاج إلى جواز سفرك أو هويتك. من فضلك لا ترسل نسخة منهما.',
      links: 'روابط صفحاتك على وسائل التواصل',
      linksHint: 'رابط واحد في كل سطر، 3 روابط على الأكثر.',
      use: 'نستخدم بياناتك للتوظيف فقط.',
      useMore: 'كيف نستخدم بياناتك',
      send: 'أرسل طلبي',
      sending: 'جارٍ الإرسال…',
      sendingCv: 'جارٍ إرسال سيرتك الذاتية: {n}%',
    },
    errors: {
      name: 'اكتب اسمك الكامل.',
      phone: 'تحقق من رقم الهاتف. يجب ألا يقل عن 8 أرقام.',
      telegram: 'تحقق من اسم المستخدم. مثال: \u2066@abebe_12\u2069',
      email: 'تحقق من البريد الإلكتروني. مثال: \u2066name@example.com\u2069',
      area: 'اكتب أين تسكن.',
      role: 'اختر الوظيفة التي تريدها.',
      education: 'اختر مستواك التعليمي.',
      experience: 'النص طويل جدًا. اختصره.',
      why: 'اكتب لماذا تريد هذه الوظيفة.',
      links: 'تحقق من الروابط. اكتب العنوان كاملًا، رابطًا في كل سطر، 3 على الأكثر.',
      cv: 'أضف سيرتك الذاتية: ملف PDF أو Word أو صورة.',
      cvBig: 'هذا الملف أكبر من 5 MB. اختر ملفًا أصغر، أو صوّر سيرتك الذاتية.',
      cvType: 'لا يمكننا فتح هذا النوع من الملفات. اختر ملف PDF أو Word أو صورة (JPG أو PNG).',
      cvLost: 'لم تصل سيرتك الذاتية. اضغط إرسال مرة أخرى.',
    },
    failed: { title: 'لم يُرسل طلبك', text: 'ما كتبته ما زال هنا. تحقق من الإنترنت وأرسله مرة أخرى، أو تواصل معنا بطريقة أخرى.', again: 'أرسل مرة أخرى' },
    received: { title: 'وصلنا طلبك', text: 'شكرًا لك. سيقرؤه فريقنا، وإذا أردنا التحدث معك فسنتواصل معك.', email: 'سيصلك تأكيد على بريدك الإلكتروني. قد يستغرق ذلك بضع دقائق. إذا لم تجده، فابحث أيضًا في مجلد الرسائل غير المرغوب فيها (spam).', home: 'اذهب إلى الصفحة الرئيسية' },
  },
};

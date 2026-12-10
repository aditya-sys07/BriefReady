export type AppLanguage = 'en' | 'hi' | 'nl' | 'es' | 'fr' | 'de';

export interface LanguageOption {
  code: AppLanguage;
  shortLabel: string;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'hi', shortLabel: 'हिं', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'nl', shortLabel: 'NL', nativeName: 'Nederlands', englishName: 'Dutch' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', englishName: 'German' },
];

export interface TranslationDict {
  // Header & Nav
  navHowItWorks: string;
  navHonestyProof: string;
  navFindFreelancer: string;
  navFaq: string;
  navLogin: string;
  navLogout: string;
  navSwitchRole: string;
  navLexicon: string;
  navClientBrief: string;
  navFreelancerWorkspace: string;
  languageLabel: string;

  // Hero
  heroLine1Word1: string;
  heroLine1Word2: string;
  heroLine2Word1: string;
  heroLine2Word2: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  livePreviewTitle: string;
  tryMessageLabel: string;
  marqueeHeader: string;
  marqueeHoverHint: string;
  howStep1Title: string;
  howStep1Desc: string;
  howStep2Title: string;
  howStep2Desc: string;
  howStep3Title: string;
  howStep3Desc: string;

  // Honesty Proof Section
  honestyTitle: string;
  honestyDescPrefix: string;
  honestyDescSuffix: string;
  honestyRunBtn: string;
  honestyRerunBtn: string;
  honestyRunningBtn: string;
  honestyAuditedInput: string;
  honestySimulatedForge: string;
  honestyReadyStatus: string;
  honestyPassedStatus: string;
  honestyCheckingStatus: string;
  honestyTryOwnBtn: string;

  // Login Screen
  loginBackHome: string;
  loginKicker: string;
  loginTitle: string;
  loginSubtitle: string;
  loginClientTitle: string;
  loginClientDesc: string;
  loginClientPath: string;
  loginFreelancerTitle: string;
  loginFreelancerDesc: string;
  loginFreelancerPath: string;
  loginSelected: string;
  loginNameLabel: string;
  loginEmailLabel: string;
  loginBrowserOnly: string;
  loginContinueClient: string;
  loginContinueFreelancer: string;

  // Freelancer Format Picker
  formatKicker: string;
  formatSwitchToClient: string;
  formatTitle: string;
  formatSubtitle: string;
  formatSoloTitle: string;
  formatSoloSub: string;
  formatSoloDesc: string;
  formatSoloCta: string;
  formatStartupTitle: string;
  formatStartupSub: string;
  formatStartupDesc: string;
  formatStartupCta: string;

  // Client Workflow
  clientPathPrefix: string;
  clientHeading: string;
  clientSwitchFreelancer: string;
  clientStep1Title: string;
  clientStep1Sub: string;
  clientStep2Title: string;
  clientStep2Sub: string;
  clientStep3Title: string;
  clientStep3Sub: string;
  clientReqDesc: string;
  clientLoadVague: string;
  clientLoadComplete: string;
  clientProjectType: string;
  clientProjectTitle: string;
  clientClearFields: string;
  clientRunCheck: string;
  clientBriefCompleteHeading: string;
  clientEditReqs: string;
  clientCopyBrief: string;
  clientCopiedBrief: string;
  clientFindFreelancerBtn: string;

  // Freelancer Workspace
  workspacePathPrefix: string;
  workspaceSoloTitle: string;
  workspaceStartupTitle: string;
  workspaceSoloPill: string;
  workspaceStartupPill: string;
  wsStep1Title: string;
  wsStep1Sub: string;
  wsStep2Title: string;
  wsStep2Sub: string;
  wsStep3Title: string;
  wsStep3Sub: string;
  wsStep4Title: string;
  wsStep4Sub: string;
  wsGuideLabel: string;
  wsGuideHide: string;
  wsGuideShow: string;
  wsGuideStep1Desc: string;
  wsGuideStep2Desc: string;
  wsGuideStep3Desc: string;
  wsGuideStep4Desc: string;
  sourceHeading: string;
  sourceSampleLabel: string;
  sourceGetBriefBtn: string;
  sourceClearBtn: string;
  sourcePrivacyNote: string;
  reviewHeading: string;
  reviewEmptyTitle: string;
  reviewTabFindings: string;
  reviewTabBrief: string;
  reviewTabQuestions: string;
  reviewCopyBrief: string;
  reviewCopyChecklist: string;
  reviewCopyQuestions: string;
  reviewCopyFull: string;

  // Survey Section
  surveyTitle: string;
  surveyDesc: string;
  surveyBack: string;
  surveySkip: string;
  surveyContinue: string;
  surveySeeMatches: string;
  surveyMatchesTitle: string;
  surveyEditAnswers: string;
  surveyStartOver: string;

  // FAQ & Footer & Chatbot
  faqKicker: string;
  faqTitle: string;
  footerTagline: string;
  chatAskBtn: string;
  chatCloseBtn: string;
  chatTitle: string;
  chatSub: string;
  chatShouldHelp: string;
  chatYesHelp: string;
  chatNotNow: string;
  chatPlaceholder: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  en: {
    navHowItWorks: 'How it works',
    navHonestyProof: 'Honesty proof',
    navFindFreelancer: 'Find a freelancer',
    navFaq: 'FAQ',
    navLogin: 'Login',
    navLogout: 'Log out',
    navSwitchRole: 'Switch role',
    navLexicon: 'Lexicon',
    navClientBrief: 'Client Brief',
    navFreelancerWorkspace: 'Freelancer Workspace',
    languageLabel: 'Language',

    heroLine1Word1: 'Clarify',
    heroLine1Word2: 'first.',
    heroLine2Word1: 'Build',
    heroLine2Word2: 'once.',
    heroSubtitle:
      'Sign in as a Client to build a complete 6-field brief with automatic missing-info checks, or as a Freelancer / Small Startup to turn one vague WhatsApp or email request into verified findings, a deliverables checklist, and ranked client questions.',
    heroPrimaryCta: 'Login to start',
    heroSecondaryCta: 'Find a freelancer',
    livePreviewTitle: 'Live Honesty Preview',
    tryMessageLabel: 'Try message:',
    marqueeHeader: 'Caught before scope creep begins',
    marqueeHoverHint: 'Hover to pause live stream',
    howStep1Title: 'Paste the raw message',
    howStep1Desc:
      'Drop in any WhatsApp DM, email, or Romanized Hinglish note. Pick the project type and run local analysis in one click.',
    howStep2Title: 'Review every verified quote',
    howStep2Desc:
      'Inspect Confirmed facts, Unclear adjectives, and Missing items with linked highlighting. Edit, dismiss, or resolve gaps inline.',
    howStep3Title: 'Copy brief & client questions',
    howStep3Desc:
      'Export a clean brief, deliverables checklist, and WhatsApp or email questions — ready to confirm before quoting or building.',

    honestyTitle: 'Verify our zero-assumption engine live',
    honestyDescPrefix:
      'Generic tools silently invent missing pages, dates, and budgets. Run our 6-point honesty audit on',
    honestyDescSuffix:
      '— including a simulated forged quote — to watch every safeguard pass in real time.',
    honestyRunBtn: 'Run 6-point honesty audit',
    honestyRerunBtn: 'Re-run honesty audit',
    honestyRunningBtn: 'Running 6 checks…',
    honestyAuditedInput: 'Audited input:',
    honestySimulatedForge: 'Simulated forged quote: “$5,000”',
    honestyReadyStatus: 'Ready',
    honestyPassedStatus: 'Passed',
    honestyCheckingStatus: 'Checking…',
    honestyTryOwnBtn: 'Try with your own brief',

    loginBackHome: 'Back to landing page',
    loginKicker: 'Choose your workspace path',
    loginTitle: 'Sign in to BriefReady',
    loginSubtitle:
      'Select whether you are preparing a project brief as a client or clarifying an incoming request as a freelancer or small startup team.',
    loginClientTitle: 'Client login',
    loginClientDesc:
      'Fill a guided 6-mandatory-field Requirements box, run the instant Missing-info check to fix gaps, and get a brief ready to share.',
    loginClientPath: 'Client path',
    loginFreelancerTitle: 'Freelancer login',
    loginFreelancerDesc:
      'Choose Solo freelancer (Standard brief) or Small startup (Team brief format), paste one client message, review verified findings, tick deliverables, and copy your brief + ranked questions.',
    loginFreelancerPath: 'Freelancer path',
    loginSelected: 'Selected',
    loginNameLabel: 'Your name (optional)',
    loginEmailLabel: 'Work email (optional)',
    loginBrowserOnly: 'Browser-only session — no account server or password required.',
    loginContinueClient: 'Continue as Client',
    loginContinueFreelancer: 'Continue as Freelancer',

    formatKicker: 'Freelancer login · Signed in as',
    formatSwitchToClient: 'Switch to Client login',
    formatTitle: 'Choose your brief format',
    formatSubtitle:
      'Both paths use the exact same verified quote analysis, checklist, and ranked client questions. You can switch formats anytime inside the workspace.',
    formatSoloTitle: 'Solo freelancer',
    formatSoloSub: 'Standard brief',
    formatSoloDesc:
      'Fast, lightweight brief covering Deliverable, Pages/Scope, Features, Content Owner, Deadline, Budget, Revisions, Hosting, and Definition of Done.',
    formatSoloCta: 'Open Standard brief',
    formatStartupTitle: 'Small startup',
    formatStartupSub: 'Team brief format',
    formatStartupDesc:
      'Everything in the Standard brief plus Team Coordination fields: Project Lead, Client Stakeholders & Approvers, QA & Handoff Owner, and Team Milestone Checkpoints.',
    formatStartupCta: 'Open Team brief format',

    clientPathPrefix: 'Client path · Signed in as',
    clientHeading: 'Build a clear client brief',
    clientSwitchFreelancer: 'Switch to Freelancer login',
    clientStep1Title: 'Requirements box',
    clientStep1Sub: '6 mandatory fields',
    clientStep2Title: 'Missing-info check',
    clientStep2Sub: 'Flags gaps; client fixes',
    clientStep3Title: 'Brief complete',
    clientStep3Sub: 'Ready to share',
    clientReqDesc:
      'Complete the 6 mandatory fields below. Our Missing-info check will flag blank or vague details before you share.',
    clientLoadVague: 'Load vague sample',
    clientLoadComplete: 'Load complete sample',
    clientProjectType: 'Project type',
    clientProjectTitle: 'Project title (optional)',
    clientClearFields: 'Clear fields',
    clientRunCheck: 'Run Missing-Info Check',
    clientBriefCompleteHeading: 'Brief complete — Ready to share',
    clientEditReqs: 'Edit requirements',
    clientCopyBrief: 'Copy Brief',
    clientCopiedBrief: 'Copied brief to clipboard',
    clientFindFreelancerBtn: 'Find a freelancer for this brief',

    workspacePathPrefix: 'Freelancer path · Signed in as',
    workspaceSoloTitle: 'Solo freelancer — Standard brief workspace',
    workspaceStartupTitle: 'Small startup — Team brief workspace',
    workspaceSoloPill: 'Solo freelancer (Standard)',
    workspaceStartupPill: 'Small startup (Team format)',
    wsStep1Title: 'Paste client request',
    wsStep1Sub: 'One message in',
    wsStep2Title: 'Draft brief',
    wsStep2Sub: 'Confirmed, unclear, missing',
    wsStep3Title: 'Edit and tick checklist',
    wsStep3Sub: 'Fix draft, tick deliverables',
    wsStep4Title: 'Copy and send',
    wsStep4Sub: 'Brief plus ranked questions',
    wsGuideLabel: 'First-time freelancer guide · 4 steps to your draft brief',
    wsGuideHide: 'Hide guide',
    wsGuideShow: 'Show 4-step guide',
    wsGuideStep1Desc:
      'Paste one raw WhatsApp DM, email, or chat note into Box 1 above—or tap a sample chip to try it right away.',
    wsGuideStep2Desc:
      'Review Confirmed quotes, Unclear adjectives like “modern” or “ASAP”, and Missing gaps. Click any quote to highlight it.',
    wsGuideStep3Desc:
      'Open Draft Brief & Checklist to edit wording and tick deliverables. Unsettled details stay safely marked “To be confirmed”.',
    wsGuideStep4Desc:
      'Open Client Questions, pick WhatsApp or Email tone, and copy your brief plus ranked questions before quoting or building.',
    sourceHeading: '1. Paste Request & Original Source',
    sourceSampleLabel: 'Or load a sample request',
    sourceGetBriefBtn: 'Get Draft Brief',
    sourceClearBtn: 'Clear Workspace',
    sourcePrivacyNote: 'Your text never leaves this device.',
    reviewHeading: '2. Draft Brief, Review & Questions',
    reviewEmptyTitle: 'Your honest draft brief will appear here',
    reviewTabFindings: 'Findings & Verification',
    reviewTabBrief: 'Draft Brief & Checklist',
    reviewTabQuestions: 'Client Questions',
    reviewCopyBrief: 'Copy Draft Brief',
    reviewCopyChecklist: 'Copy Checklist',
    reviewCopyQuestions: 'Copy Client Questions',
    reviewCopyFull: 'Copy Full Package',

    surveyTitle: 'Find your freelancer',
    surveyDesc:
      'Not sure who to reach out to? Answer up to seven calm, multiple-choice questions — skip or pick “Not sure yet” anytime — to see sample profiles matched transparently on your criteria.',
    surveyBack: 'Back',
    surveySkip: 'Skip',
    surveyContinue: 'Continue',
    surveySeeMatches: 'See your matches',
    surveyMatchesTitle: 'Your matches',
    surveyEditAnswers: 'Edit answers',
    surveyStartOver: 'Start over',

    faqKicker: 'Frequently asked questions',
    faqTitle: 'Quick answers before you start',
    footerTagline: 'Clarify First. Build Once.',
    chatAskBtn: 'Ask a question',
    chatCloseBtn: 'Close help',
    chatTitle: 'BriefReady Help',
    chatSub: 'Instant local answers · No external API',
    chatShouldHelp: 'Should I help you?',
    chatYesHelp: 'Yes, help me',
    chatNotNow: 'Not now',
    chatPlaceholder: 'Ask a question...',
  },

  hi: {
    navHowItWorks: 'यह कैसे काम करता है',
    navHonestyProof: 'सत्यता जांच',
    navFindFreelancer: 'फ्रीलांसर खोजें',
    navFaq: 'सवाल-जवाब',
    navLogin: 'लॉगिन',
    navLogout: 'लॉग आउट',
    navSwitchRole: 'भूमिका बदलें',
    navLexicon: 'शब्दकोश',
    navClientBrief: 'क्लाइंट ब्रीफ',
    navFreelancerWorkspace: 'फ्रीलांसर कार्यक्षेत्र',
    languageLabel: 'भाषा',

    heroLine1Word1: 'पहले',
    heroLine1Word2: 'स्पष्ट करें।',
    heroLine2Word1: 'एक बार',
    heroLine2Word2: 'बनाएं।',
    heroSubtitle:
      'क्लाइंट के रूप में लॉगिन करें और स्वचालित जांच के साथ 6 ज़रूरी जानकारी वाला ब्रीफ बनाएं, या फ्रीलांसर / छोटे स्टार्टअप के रूप में किसी भी अधूरे WhatsApp या ईमेल संदेश को सत्यापित ब्रीफ, चेकलिस्ट और प्राथमिकता वाले सवालों में बदलें।',
    heroPrimaryCta: 'शुरू करने के लिए लॉगिन करें',
    heroSecondaryCta: 'फ्रीलांसर खोजें',
    livePreviewTitle: 'लाइव सत्यता पूर्वावलोकन',
    tryMessageLabel: 'संदेश आज़माएं:',
    marqueeHeader: 'काम शुरू होने से पहले पकड़ी गई कमियां',
    marqueeHoverHint: 'रोकने के लिए माउस ले जाएं',
    howStep1Title: 'असली संदेश पेस्ट करें',
    howStep1Desc:
      'कोई भी WhatsApp मैसेज, ईमेल या हिंग्लिश नोट पेस्ट करें। प्रोजेक्ट का प्रकार चुनें और एक क्लिक में स्थानीय विश्लेषण चलाएं।',
    howStep2Title: 'हर सत्यापित उद्धरण जांचें',
    howStep2Desc:
      'Confirmed तथ्य, Unclear शब्द और Missing जानकारी को हाइलाइट के साथ देखें। तुरंत सुधारें या हल करें।',
    howStep3Title: 'ब्रीफ और सवाल कॉपी करें',
    howStep3Desc:
      'साफ़ ड्राफ्ट ब्रीफ, चेकलिस्ट और WhatsApp/ईमेल सवाल एक्सपोर्ट करें — काम शुरू करने से पहले पुष्टि के लिए तैयार।',

    honestyTitle: 'बिना अनुमान वाले इंजन की लाइव जांच करें',
    honestyDescPrefix:
      'आम AI टूल चुपचाप पेज, तारीख और बजट का अनुमान लगा लेते हैं। नीचे क्लिक करके',
    honestyDescSuffix:
      'पर 6 असली सुरक्षा जांच चलाएं — जिसमें नकली "$5,000" कोट को रोकना भी शामिल है।',
    honestyRunBtn: '6-बिंदु सत्यता जांच चलाएं',
    honestyRerunBtn: 'जांच फिर से चलाएं',
    honestyRunningBtn: '6 जांच चल रही हैं…',
    honestyAuditedInput: 'जांचा गया संदेश:',
    honestySimulatedForge: 'नकली कोट परीक्षण: “$5,000”',
    honestyReadyStatus: 'तैयार',
    honestyPassedStatus: 'सफल',
    honestyCheckingStatus: 'जांच जारी…',
    honestyTryOwnBtn: 'अपने ब्रीफ के साथ आज़माएं',

    loginBackHome: 'मुख्य पृष्ठ पर वापस जाएं',
    loginKicker: 'अपना कार्यक्षेत्र चुनें',
    loginTitle: 'BriefReady में साइन इन करें',
    loginSubtitle:
      'चुनें कि आप क्लाइंट के रूप में प्रोजेक्ट ब्रीफ तैयार कर रहे हैं या फ्रीलांसर / स्टार्टअप टीम के रूप में क्लाइंट का संदेश स्पष्ट कर रहे हैं।',
    loginClientTitle: 'क्लाइंट लॉगिन',
    loginClientDesc:
      '6 अनिवार्य फील्ड वाला रिक्वायरमेंट्स बॉक्स भरें, तुरंत Missing-info जांच चलाएं और साझा करने के लिए तैयार ब्रीफ पाएं।',
    loginClientPath: 'क्लाइंट मार्ग',
    loginFreelancerTitle: 'फ्रीलांसर लॉगिन',
    loginFreelancerDesc:
      'सोलो फ्रीलांसर या छोटा स्टार्टअप चुनें, एक क्लाइंट संदेश पेस्ट करें, सत्यापित बिंदु देखें, चेकलिस्ट टिक करें और ब्रीफ कॉपी करें।',
    loginFreelancerPath: 'फ्रीलांसर मार्ग',
    loginSelected: 'चयनित',
    loginNameLabel: 'आपका नाम (वैकल्पिक)',
    loginEmailLabel: 'कार्य ईमेल (वैकल्पिक)',
    loginBrowserOnly: 'केवल ब्राउज़र सत्र — किसी सर्वर या पासवर्ड की आवश्यकता नहीं।',
    loginContinueClient: 'क्लाइंट के रूप में जारी रखें',
    loginContinueFreelancer: 'फ्रीलांसर के रूप में जारी रखें',

    formatKicker: 'फ्रीलांसर लॉगिन · लॉग इन नाम:',
    formatSwitchToClient: 'क्लाइंट लॉगिन पर जाएं',
    formatTitle: 'अपना ब्रीफ प्रारूप चुनें',
    formatSubtitle:
      'दोनों विकल्पों में वही सत्यापित विश्लेषण, चेकलिस्ट और क्लाइंट सवाल मिलते हैं। आप कभी भी प्रारूप बदल सकते हैं।',
    formatSoloTitle: 'सोलो फ्रीलांसर',
    formatSoloSub: 'स्टैंडर्ड ब्रीफ',
    formatSoloDesc:
      'तेज़ और सरल ब्रीफ: डिलीवरेबल, पेज/स्कोप, फीचर्स, कंटेंट मालिक, समयसीमा, बजट, रिविज़न और होस्टिंग शामिल।',
    formatSoloCta: 'स्टैंडर्ड ब्रीफ खोलें',
    formatStartupTitle: 'छोटा स्टार्टअप',
    formatStartupSub: 'टीम ब्रीफ प्रारूप',
    formatStartupDesc:
      'स्टैंडर्ड ब्रीफ की सभी जानकारी के साथ टीम समन्वय: प्रोजेक्ट लीड, स्वीकृति देने वाले, QA मालिक और माइलस्टोन।',
    formatStartupCta: 'टीम ब्रीफ खोलें',

    clientPathPrefix: 'क्लाइंट मार्ग · लॉग इन नाम:',
    clientHeading: 'स्पष्ट क्लाइंट ब्रीफ बनाएं',
    clientSwitchFreelancer: 'फ्रीलांसर लॉगिन पर जाएं',
    clientStep1Title: 'आवश्यकता बॉक्स',
    clientStep1Sub: '6 अनिवार्य फ़ील्ड',
    clientStep2Title: 'छूटी जानकारी जांच',
    clientStep2Sub: 'कमियां दिखाए; तुरंत सुधारें',
    clientStep3Title: 'ब्रीफ तैयार',
    clientStep3Sub: 'साझा करने के लिए तैयार',
    clientReqDesc:
      'नीचे दिए 6 अनिवार्य फ़ील्ड भरें या क्विक-पिक चुनें। हमारी जांच साझा करने से पहले अधूरी या अस्पष्ट बातें दिखाएगी।',
    clientLoadVague: 'अस्पष्ट उदाहरण भरें',
    clientLoadComplete: 'पूर्ण उदाहरण भरें',
    clientProjectType: 'प्रोजेक्ट का प्रकार',
    clientProjectTitle: 'प्रोजेक्ट का नाम (वैकल्पिक)',
    clientClearFields: 'सभी फ़ील्ड साफ़ करें',
    clientRunCheck: 'छूटी जानकारी की जांच करें',
    clientBriefCompleteHeading: 'ब्रीफ पूरा हुआ — साझा करने के लिए तैयार',
    clientEditReqs: 'आवश्यकताएं संपादित करें',
    clientCopyBrief: 'ब्रीफ कॉपी करें',
    clientCopiedBrief: 'ब्रीफ क्लिपबोर्ड पर कॉपी हो गया',
    clientFindFreelancerBtn: 'इस ब्रीफ के लिए फ्रीलांसर खोजें',

    workspacePathPrefix: 'फ्रीलांसर मार्ग · लॉग इन नाम:',
    workspaceSoloTitle: 'सोलो फ्रीलांसर — स्टैंडर्ड ब्रीफ कार्यक्षेत्र',
    workspaceStartupTitle: 'छोटा स्टार्टअप — टीम ब्रीफ कार्यक्षेत्र',
    workspaceSoloPill: 'सोलो फ्रीलांसर (स्टैंडर्ड)',
    workspaceStartupPill: 'छोटा स्टार्टअप (टीम प्रारूप)',
    wsStep1Title: 'क्लाइंट संदेश पेस्ट करें',
    wsStep1Sub: 'एक संदेश डालें',
    wsStep2Title: 'ड्राफ्ट ब्रीफ',
    wsStep2Sub: 'Confirmed, Unclear, Missing',
    wsStep3Title: 'संपादित करें और टिक करें',
    wsStep3Sub: 'ड्राफ्ट सुधारें, चेकलिस्ट टिक करें',
    wsStep4Title: 'कॉपी करें और भेजें',
    wsStep4Sub: 'ब्रीफ और प्राथमिकता वाले सवाल',
    wsGuideLabel: 'पहली बार फ्रीलांसर गाइड · ड्राफ्ट ब्रीफ के 4 आसान चरण',
    wsGuideHide: 'गाइड छिपाएं',
    wsGuideShow: '4-चरणीय गाइड दिखाएं',
    wsGuideStep1Desc:
      'ऊपर बॉक्स 1 में क्लाइंट का WhatsApp संदेश या ईमेल पेस्ट करें—या तुरंत आज़माने के लिए किसी सैंपल पर क्लिक करें।',
    wsGuideStep2Desc:
      'पुष्ट तथ्य, अस्पष्ट शब्द (जैसे “modern” या “ASAP”) और छूटे फैसले देखें। मूल संदेश में हाइलाइट देखने के लिए किसी भी उद्धरण पर क्लिक करें।',
    wsGuideStep3Desc:
      'ड्राफ्ट ब्रीफ और चेकलिस्ट टैब में शब्द संपादित करें और डिलीवरेबल्स टिक करें। अधूरे हिस्से सुरक्षित रूप से “To be confirmed” रहेंगे।',
    wsGuideStep4Desc:
      'क्लाइंट प्रश्न टैब में WhatsApp या ईमेल टोन चुनें, और काम शुरू करने से पहले एक क्लिक में ब्रीफ व सवाल कॉपी करें।',
    sourceHeading: '1. संदेश पेस्ट करें और मूल पाठ देखें',
    sourceSampleLabel: 'या एक उदाहरण संदेश चुनें',
    sourceGetBriefBtn: 'ड्राफ्ट ब्रीफ बनाएं',
    sourceClearBtn: 'कार्यक्षेत्र साफ़ करें',
    sourcePrivacyNote: 'आपका संदेश कभी इस डिवाइस से बाहर नहीं जाता।',
    reviewHeading: '2. ड्राफ्ट ब्रीफ, समीक्षा और सवाल',
    reviewEmptyTitle: 'आपका ईमानदार ड्राफ्ट ब्रीफ यहाँ दिखेगा',
    reviewTabFindings: 'निष्कर्ष और सत्यापन',
    reviewTabBrief: 'ड्राफ्ट ब्रीफ और चेकलिस्ट',
    reviewTabQuestions: 'क्लाइंट के सवाल',
    reviewCopyBrief: 'ड्राफ्ट ब्रीफ कॉपी करें',
    reviewCopyChecklist: 'चेकलिस्ट कॉपी करें',
    reviewCopyQuestions: 'क्लाइंट सवाल कॉपी करें',
    reviewCopyFull: 'पूरा पैकेज कॉपी करें',

    surveyTitle: 'अपना फ्रीलांसर खोजें',
    surveyDesc:
      'तय नहीं कि किससे संपर्क करें? सात आसान बहु-विकल्पीय सवालों के जवाब दें और पारदर्शी कारणों के साथ मेल खाती सैंपल प्रोफ़ाइल देखें।',
    surveyBack: 'पीछे',
    surveySkip: 'छोड़ें',
    surveyContinue: 'आगे बढ़ें',
    surveySeeMatches: 'मिलान देखें',
    surveyMatchesTitle: 'आपके लिए मिलान',
    surveyEditAnswers: 'जवाब बदलें',
    surveyStartOver: 'फिर से शुरू करें',

    faqKicker: 'अक्सर पूछे जाने वाले सवाल',
    faqTitle: 'शुरू करने से पहले त्वरित उत्तर',
    footerTagline: 'पहले स्पष्ट करें। एक बार बनाएं।',
    chatAskBtn: 'सवाल पूछें',
    chatCloseBtn: 'मदद बंद करें',
    chatTitle: 'BriefReady सहायता',
    chatSub: 'तुरंत स्थानीय उत्तर · कोई बाहरी API नहीं',
    chatShouldHelp: 'क्या मैं आपकी मदद करूँ?',
    chatYesHelp: 'हाँ, मदद करें',
    chatNotNow: 'अभी नहीं',
    chatPlaceholder: 'अपना सवाल पूछें...',
  },

  nl: {
    navHowItWorks: 'Hoe het werkt',
    navHonestyProof: 'Eerlijkheidsbewijs',
    navFindFreelancer: 'Vind een freelancer',
    navFaq: 'Veelgestelde vragen',
    navLogin: 'Inloggen',
    navLogout: 'Uitloggen',
    navSwitchRole: 'Rol wisselen',
    navLexicon: 'Woordenlijst',
    navClientBrief: 'Klantbriefing',
    navFreelancerWorkspace: 'Freelancer werkruimte',
    languageLabel: 'Taal',

    heroLine1Word1: 'Verhelder',
    heroLine1Word2: 'eerst.',
    heroLine2Word1: 'Bouw',
    heroLine2Word2: 'één keer.',
    heroSubtitle:
      'Log in als Klant om een volledige briefing met 6 verplichte velden en automatische controle op te stellen, of als Freelancer / Kleine Startup om één vaag WhatsApp- of e-mailbericht om te zetten in geverifieerde punten, een checklist en klantvragen.',
    heroPrimaryCta: 'Inloggen om te starten',
    heroSecondaryCta: 'Vind een freelancer',
    livePreviewTitle: 'Live Eerlijkheidsvoorbeeld',
    tryMessageLabel: 'Probeer bericht:',
    marqueeHeader: 'Opgespoord vóór scope creep begint',
    marqueeHoverHint: 'Beweeg erover om te pauzeren',
    howStep1Title: 'Plak het ruwe bericht',
    howStep1Desc:
      'Plak een WhatsApp-bericht, e-mail of korte notitie. Kies het projecttype en voer direct een lokale analyse uit.',
    howStep2Title: 'Bekijk elk geverifieerd citaat',
    howStep2Desc:
      'Inspecteer bevestigde feiten, vage termen en ontbrekende keuzes met gekoppelde markering. Pas direct aan.',
    howStep3Title: 'Kopieer briefing & klantvragen',
    howStep3Desc:
      'Exporteer een heldere briefing, opleverchecklist en vragen voor WhatsApp of e-mail — klaar vóór de offerte.',

    honestyTitle: 'Test onze nul-aannames-engine live',
    honestyDescPrefix:
      'Standaard tools verzinnen stilletjes pagina’s, deadlines en budgetten. Voer onze 6-punts audit uit op',
    honestyDescSuffix:
      '— inclusief een gesimuleerd vervalst citaat — en zie elke controle direct slagen.',
    honestyRunBtn: 'Start 6-punts eerlijkheidsaudit',
    honestyRerunBtn: 'Audit opnieuw uitvoeren',
    honestyRunningBtn: '6 controles uitvoeren…',
    honestyAuditedInput: 'Gecontroleerde invoer:',
    honestySimulatedForge: 'Gesimuleerd nep-citaat: “$5,000”',
    honestyReadyStatus: 'Klaar',
    honestyPassedStatus: 'Geslaagd',
    honestyCheckingStatus: 'Controleren…',
    honestyTryOwnBtn: 'Probeer met je eigen briefing',

    loginBackHome: 'Terug naar startpagina',
    loginKicker: 'Kies je werkruimte',
    loginTitle: 'Inloggen bij BriefReady',
    loginSubtitle:
      'Kies of je als klant een projectbriefing opstelt of als freelancer / startup een binnenkomend verzoek verduidelijkt.',
    loginClientTitle: 'Klant login',
    loginClientDesc:
      'Vul de begeleide 6 verplichte velden in, voer direct de ontbrekende-infocheck uit en ontvang een deelbare briefing.',
    loginClientPath: 'Klantpad',
    loginFreelancerTitle: 'Freelancer login',
    loginFreelancerDesc:
      'Kies Solo freelancer of Kleine startup, plak één klantbericht, bekijk geverifieerde bevindingen, vink deliverables af en kopieer alles.',
    loginFreelancerPath: 'Freelancerpad',
    loginSelected: 'Geselecteerd',
    loginNameLabel: 'Jouw naam (optioneel)',
    loginEmailLabel: 'Zakelijk e-mailadres (optioneel)',
    loginBrowserOnly: 'Alleen browser-sessie — geen accountserver of wachtwoord nodig.',
    loginContinueClient: 'Doorgaan als Klant',
    loginContinueFreelancer: 'Doorgaan als Freelancer',

    formatKicker: 'Freelancer login · Ingelogd als',
    formatSwitchToClient: 'Wissel naar Klant login',
    formatTitle: 'Kies je briefingformaat',
    formatSubtitle:
      'Beide paden gebruiken exact dezelfde citaatverificatie, checklist en geprioriteerde klantvragen. Je kunt altijd wisselen.',
    formatSoloTitle: 'Solo freelancer',
    formatSoloSub: 'Standaard briefing',
    formatSoloDesc:
      'Snelle, lichte briefing met Oplevering, Pagina’s, Functies, Content-eigenaar, Deadline, Budget, Revisies en Hosting.',
    formatSoloCta: 'Open Standaard briefing',
    formatStartupTitle: 'Kleine startup',
    formatStartupSub: 'Teambriefing formaat',
    formatStartupDesc:
      'Alles uit de standaard briefing plus teamcoördinatie: Projectleider, Goedkeurders, QA-eigenaar en Mijlpalen.',
    formatStartupCta: 'Open Teambriefing formaat',

    clientPathPrefix: 'Klantpad · Ingelogd als',
    clientHeading: 'Stel een heldere klantbriefing op',
    clientSwitchFreelancer: 'Wissel naar Freelancer login',
    clientStep1Title: 'Vereistenbox',
    clientStep1Sub: '6 verplichte velden',
    clientStep2Title: 'Ontbrekende-infocheck',
    clientStep2Sub: 'Signaleert gaten; direct op te lossen',
    clientStep3Title: 'Briefing compleet',
    clientStep3Sub: 'Klaar om te delen',
    clientReqDesc:
      'Vul de 6 verplichte velden hieronder in of gebruik de snelle keuzeknoppen. Onze controle markeert vage of lege details.',
    clientLoadVague: 'Laad vaag voorbeeld',
    clientLoadComplete: 'Laad volledig voorbeeld',
    clientProjectType: 'Projecttype',
    clientProjectTitle: 'Projecttitel (optioneel)',
    clientClearFields: 'Velden wissen',
    clientRunCheck: 'Start ontbrekende-infocheck',
    clientBriefCompleteHeading: 'Briefing compleet — Klaar om te delen',
    clientEditReqs: 'Vereisten bewerken',
    clientCopyBrief: 'Kopieer briefing',
    clientCopiedBrief: 'Briefing gekopieerd naar klembord',
    clientFindFreelancerBtn: 'Vind een freelancer voor deze briefing',

    workspacePathPrefix: 'Freelancerpad · Ingelogd als',
    workspaceSoloTitle: 'Solo freelancer — Standaard briefing werkruimte',
    workspaceStartupTitle: 'Kleine startup — Teambriefing werkruimte',
    workspaceSoloPill: 'Solo freelancer (Standaard)',
    workspaceStartupPill: 'Kleine startup (Teamformaat)',
    wsStep1Title: 'Plak klantverzoek',
    wsStep1Sub: 'Eén bericht erin',
    wsStep2Title: 'Conceptbriefing',
    wsStep2Sub: 'Bevestigd, onduidelijk, ontbrekend',
    wsStep3Title: 'Bewerk & vink af',
    wsStep3Sub: 'Verbeter concept, vink checklist af',
    wsStep4Title: 'Kopieer & verstuur',
    wsStep4Sub: 'Briefing plus gerangschikte vragen',
    wsGuideLabel: 'Gids voor nieuwe freelancers · 4 stappen naar je conceptbriefing',
    wsGuideHide: 'Gids verbergen',
    wsGuideShow: '4-stappengids tonen',
    wsGuideStep1Desc:
      'Plak één WhatsApp-bericht of e-mail van je klant in Vak 1 hierboven—of klik op een voorbeeld om direct te starten.',
    wsGuideStep2Desc:
      'Bekijk Bevestigde citaten, Onduidelijke woorden (“modern”, “ASAP”) en Ontbrekende keuzes. Klik op een citaat om het te markeren.',
    wsGuideStep3Desc:
      'Open Conceptbriefing & Checklist om tekst te bewerken en deliverables af te vinken. Open punten blijven “To be confirmed”.',
    wsGuideStep4Desc:
      'Ga naar Klantvragen, kies WhatsApp- of e-mailtoon en kopieer je briefing plus belangrijkste vragen in één klik.',
    sourceHeading: '1. Plak verzoek & originele bron',
    sourceSampleLabel: 'Of laad een voorbeeldbericht',
    sourceGetBriefBtn: 'Maak conceptbriefing',
    sourceClearBtn: 'Werkruimte wissen',
    sourcePrivacyNote: 'Je tekst verlaat dit apparaat nooit.',
    reviewHeading: '2. Conceptbriefing, controle & vragen',
    reviewEmptyTitle: 'Je eerlijke conceptbriefing verschijnt hier',
    reviewTabFindings: 'Bevindingen & verificatie',
    reviewTabBrief: 'Conceptbriefing & checklist',
    reviewTabQuestions: 'Klantvragen',
    reviewCopyBrief: 'Kopieer briefing',
    reviewCopyChecklist: 'Kopieer checklist',
    reviewCopyQuestions: 'Kopieer klantvragen',
    reviewCopyFull: 'Kopieer volledig pakket',

    surveyTitle: 'Vind jouw freelancer',
    surveyDesc:
      'Weet je niet wie je moet benaderen? Beantwoord tot zeven rustige meerkeuzevragen en bekijk transparant gematchte voorbeeldprofielen.',
    surveyBack: 'Terug',
    surveySkip: 'Overslaan',
    surveyContinue: 'Doorgaan',
    surveySeeMatches: 'Bekijk matches',
    surveyMatchesTitle: 'Jouw matches',
    surveyEditAnswers: 'Antwoorden wijzigen',
    surveyStartOver: 'Opnieuw beginnen',

    faqKicker: 'Veelgestelde vragen',
    faqTitle: 'Snelle antwoorden voordat je begint',
    footerTagline: 'Verhelder eerst. Bouw één keer.',
    chatAskBtn: 'Stel een vraag',
    chatCloseBtn: 'Hulp sluiten',
    chatTitle: 'BriefReady Hulp',
    chatSub: 'Directe lokale antwoorden · Geen externe API',
    chatShouldHelp: 'Zal ik je helpen?',
    chatYesHelp: 'Ja, help mij',
    chatNotNow: 'Nu niet',
    chatPlaceholder: 'Stel een vraag...',
  },

  es: {
    navHowItWorks: 'Cómo funciona',
    navHonestyProof: 'Prueba real',
    navFindFreelancer: 'Buscar freelancer',
    navFaq: 'Preguntas',
    navLogin: 'Iniciar sesión',
    navLogout: 'Cerrar sesión',
    navSwitchRole: 'Cambiar rol',
    navLexicon: 'Léxico',
    navClientBrief: 'Brief de Cliente',
    navFreelancerWorkspace: 'Espacio Freelancer',
    languageLabel: 'Idioma',

    heroLine1Word1: 'Aclara',
    heroLine1Word2: 'primero.',
    heroLine2Word1: 'Construye',
    heroLine2Word2: 'una vez.',
    heroSubtitle:
      'Inicia sesión como Cliente para crear un brief completo de 6 campos con revisión automática, o como Freelancer / Pequeña Startup para convertir un mensaje vago de WhatsApp o correo en hallazgos verificados, lista de entregables y preguntas clave.',
    heroPrimaryCta: 'Iniciar sesión para empezar',
    heroSecondaryCta: 'Buscar freelancer',
    livePreviewTitle: 'Vista Previa de Honestidad',
    tryMessageLabel: 'Probar mensaje:',
    marqueeHeader: 'Detectado antes del cambio de alcance',
    marqueeHoverHint: 'Pasa el cursor para pausar',
    howStep1Title: 'Pega el mensaje original',
    howStep1Desc:
      'Pega cualquier WhatsApp, correo o nota rápida. Elige el tipo de proyecto y ejecuta el análisis local en un clic.',
    howStep2Title: 'Revisa cada cita verificada',
    howStep2Desc:
      'Inspecciona hechos Confirmados, frases Poco claras y datos Faltantes con resaltado enlazado.',
    howStep3Title: 'Copia el brief y preguntas',
    howStep3Desc:
      'Exporta un brief limpio, lista de entregables y preguntas para WhatsApp o correo antes de cotizar.',

    honestyTitle: 'Audita nuestro motor sin suposiciones en vivo',
    honestyDescPrefix:
      'Otras herramientas inventan páginas, fechas y presupuestos. Ejecuta nuestra auditoría de 6 puntos sobre',
    honestyDescSuffix:
      '— incluyendo una cita falsa simulada — y observa cómo pasa cada control en tiempo real.',
    honestyRunBtn: 'Ejecutar auditoría de 6 puntos',
    honestyRerunBtn: 'Volver a ejecutar auditoría',
    honestyRunningBtn: 'Ejecutando 6 pruebas…',
    honestyAuditedInput: 'Texto auditado:',
    honestySimulatedForge: 'Cita falsa simulada: “$5,000”',
    honestyReadyStatus: 'Listo',
    honestyPassedStatus: 'Aprobado',
    honestyCheckingStatus: 'Verificando…',
    honestyTryOwnBtn: 'Probar con tu propio brief',

    loginBackHome: 'Volver a la portada',
    loginKicker: 'Elige tu flujo de trabajo',
    loginTitle: 'Inicia sesión en BriefReady',
    loginSubtitle:
      'Elige si estás preparando un brief como cliente o aclarando una solicitud entrante como freelancer o equipo pequeño.',
    loginClientTitle: 'Acceso Cliente',
    loginClientDesc:
      'Completa 6 campos obligatorios guiados, ejecuta la revisión de datos faltantes y obtén un brief listo para compartir.',
    loginClientPath: 'Ruta Cliente',
    loginFreelancerTitle: 'Acceso Freelancer',
    loginFreelancerDesc:
      'Elige Freelancer individual o Pequeña startup, pega un mensaje del cliente, verifica los hallazgos y copia brief + preguntas.',
    loginFreelancerPath: 'Ruta Freelancer',
    loginSelected: 'Seleccionado',
    loginNameLabel: 'Tu nombre (opcional)',
    loginEmailLabel: 'Correo de trabajo (opcional)',
    loginBrowserOnly: 'Sesión solo en el navegador — sin servidores ni contraseñas.',
    loginContinueClient: 'Continuar como Cliente',
    loginContinueFreelancer: 'Continuar como Freelancer',

    formatKicker: 'Acceso Freelancer · Conectado como',
    formatSwitchToClient: 'Cambiar a Acceso Cliente',
    formatTitle: 'Elige tu formato de brief',
    formatSubtitle:
      'Ambos formatos incluyen la misma verificación exacta de citas, checklist y preguntas priorizadas. Puedes cambiar cuando quieras.',
    formatSoloTitle: 'Freelancer individual',
    formatSoloSub: 'Brief estándar',
    formatSoloDesc:
      'Brief ágil que cubre Entregable, Páginas/Alcance, Funciones, Contenido, Fecha límite, Presupuesto, Revisiones y Hosting.',
    formatSoloCta: 'Abrir Brief estándar',
    formatStartupTitle: 'Pequeña startup',
    formatStartupSub: 'Formato de equipo',
    formatStartupDesc:
      'Todo lo del brief estándar más coordinación de equipo: Líder, Aprobadores, Responsable de QA e Hitos del equipo.',
    formatStartupCta: 'Abrir Formato de equipo',

    clientPathPrefix: 'Ruta Cliente · Conectado como',
    clientHeading: 'Construye un brief claro de cliente',
    clientSwitchFreelancer: 'Cambiar a Acceso Freelancer',
    clientStep1Title: 'Caja de requisitos',
    clientStep1Sub: '6 campos obligatorios',
    clientStep2Title: 'Revisión de vacíos',
    clientStep2Sub: 'Detecta huecos; corrige al instante',
    clientStep3Title: 'Brief completo',
    clientStep3Sub: 'Listo para compartir',
    clientReqDesc:
      'Completa los 6 campos obligatorios o usa los botones rápidos. Nuestra revisión marcará vacíos o términos vagos.',
    clientLoadVague: 'Cargar ejemplo vago',
    clientLoadComplete: 'Cargar ejemplo completo',
    clientProjectType: 'Tipo de proyecto',
    clientProjectTitle: 'Título del proyecto (opcional)',
    clientClearFields: 'Limpiar campos',
    clientRunCheck: 'Revisar datos faltantes',
    clientBriefCompleteHeading: 'Brief completo — Listo para compartir',
    clientEditReqs: 'Editar requisitos',
    clientCopyBrief: 'Copiar Brief',
    clientCopiedBrief: 'Brief copiado al portapapeles',
    clientFindFreelancerBtn: 'Buscar freelancer para este brief',

    workspacePathPrefix: 'Ruta Freelancer · Conectado como',
    workspaceSoloTitle: 'Freelancer individual — Espacio de brief estándar',
    workspaceStartupTitle: 'Pequeña startup — Espacio de brief de equipo',
    workspaceSoloPill: 'Freelancer individual (Estándar)',
    workspaceStartupPill: 'Pequeña startup (Equipo)',
    wsStep1Title: 'Pega solicitud del cliente',
    wsStep1Sub: 'Un mensaje de entrada',
    wsStep2Title: 'Borrador de brief',
    wsStep2Sub: 'Confirmado, poco claro, faltante',
    wsStep3Title: 'Edita y marca checklist',
    wsStep3Sub: 'Ajusta borrador y entregables',
    wsStep4Title: 'Copia y envía',
    wsStep4Sub: 'Brief más preguntas ordenadas',
    wsGuideLabel: 'Guía para freelancers nuevos · 4 pasos hacia tu brief borrador',
    wsGuideHide: 'Ocultar guía',
    wsGuideShow: 'Mostrar guía de 4 pasos',
    wsGuideStep1Desc:
      'Pega un mensaje de WhatsApp o correo del cliente en el cuadro 1 arriba, o elige un ejemplo para probar al instante.',
    wsGuideStep2Desc:
      'Revisa hechos Confirmados, palabras Poco claras (“moderno”, “ASAP”) y vacíos Faltantes. Haz clic en cualquier cita para resaltarla.',
    wsGuideStep3Desc:
      'Abre Brief borrador y checklist para editar textos y marcar entregables. Lo no definido queda seguro como “To be confirmed”.',
    wsGuideStep4Desc:
      'Ve a Preguntas al cliente, elige tono WhatsApp o Email y copia el brief junto con las preguntas clave en un clic.',
    sourceHeading: '1. Pegar solicitud y fuente original',
    sourceSampleLabel: 'O carga una solicitud de ejemplo',
    sourceGetBriefBtn: 'Generar borrador de brief',
    sourceClearBtn: 'Limpiar espacio',
    sourcePrivacyNote: 'Tu texto nunca sale de este dispositivo.',
    reviewHeading: '2. Borrador, revisión y preguntas',
    reviewEmptyTitle: 'Tu borrador honesto aparecerá aquí',
    reviewTabFindings: 'Hallazgos y verificación',
    reviewTabBrief: 'Borrador y checklist',
    reviewTabQuestions: 'Preguntas al cliente',
    reviewCopyBrief: 'Copiar borrador',
    reviewCopyChecklist: 'Copiar checklist',
    reviewCopyQuestions: 'Copiar preguntas',
    reviewCopyFull: 'Copiar paquete completo',

    surveyTitle: 'Encuentra a tu freelancer',
    surveyDesc:
      '¿No sabes a quién escribir? Responde hasta siete preguntas rápidas para ver perfiles de ejemplo con coincidencias transparentes.',
    surveyBack: 'Atrás',
    surveySkip: 'Omitir',
    surveyContinue: 'Continuar',
    surveySeeMatches: 'Ver coincidencias',
    surveyMatchesTitle: 'Tus coincidencias',
    surveyEditAnswers: 'Editar respuestas',
    surveyStartOver: 'Empezar de nuevo',

    faqKicker: 'Preguntas frecuentes',
    faqTitle: 'Respuestas rápidas antes de empezar',
    footerTagline: 'Aclara primero. Construye una vez.',
    chatAskBtn: 'Hacer una pregunta',
    chatCloseBtn: 'Cerrar ayuda',
    chatTitle: 'Ayuda BriefReady',
    chatSub: 'Respuestas locales al instante · Sin API externa',
    chatShouldHelp: '¿Te ayudo?',
    chatYesHelp: 'Sí, ayúdame',
    chatNotNow: 'Ahora no',
    chatPlaceholder: 'Haz una pregunta...',
  },

  fr: {
    navHowItWorks: 'Fonctionnement',
    navHonestyProof: 'Preuve live',
    navFindFreelancer: 'Trouver un freelance',
    navFaq: 'FAQ',
    navLogin: 'Connexion',
    navLogout: 'Déconnexion',
    navSwitchRole: 'Changer de rôle',
    navLexicon: 'Lexique',
    navClientBrief: 'Brief Client',
    navFreelancerWorkspace: 'Espace Freelance',
    languageLabel: 'Langue',

    heroLine1Word1: 'Clarifiez',
    heroLine1Word2: 'd’abord.',
    heroLine2Word1: 'Construisez',
    heroLine2Word2: 'une fois.',
    heroSubtitle:
      'Connectez-vous en tant que Client pour rédiger un brief complet en 6 champs vérifiés, ou en tant que Freelance / Petite Startup pour transformer un message WhatsApp ou e-mail flou en faits vérifiés, checklist et questions clés.',
    heroPrimaryCta: 'Connexion pour commencer',
    heroSecondaryCta: 'Trouver un freelance',
    livePreviewTitle: 'Aperçu d’Honnêteté en Direct',
    tryMessageLabel: 'Tester un message :',
    marqueeHeader: 'Repéré avant toute dérive de périmètre',
    marqueeHoverHint: 'Survolez pour mettre en pause',
    howStep1Title: 'Collez le message brut',
    howStep1Desc:
      'Déposez un message WhatsApp, e-mail ou note. Choisissez le type de projet et lancez l’analyse locale en un clic.',
    howStep2Title: 'Vérifiez chaque citation',
    howStep2Desc:
      'Examinez les faits Confirmés, termes Flous et éléments Manquants avec surlignage lié. Modifiez en ligne.',
    howStep3Title: 'Copiez le brief et les questions',
    howStep3Desc:
      'Exportez un brief clair, une checklist des livrables et des questions prêtes à envoyer avant le devis.',

    honestyTitle: 'Auditez notre moteur sans supposition en direct',
    honestyDescPrefix:
      'Les outils génériques inventent des pages, délais et budgets. Lancez notre audit en 6 points sur',
    honestyDescSuffix:
      '— incluant une fausse citation simulée — pour voir chaque garde-fou réussir en temps réel.',
    honestyRunBtn: 'Lancer l’audit en 6 points',
    honestyRerunBtn: 'Relancer l’audit',
    honestyRunningBtn: 'Exécution de 6 tests…',
    honestyAuditedInput: 'Message audité :',
    honestySimulatedForge: 'Fausse citation simulée : « $5,000 »',
    honestyReadyStatus: 'Prêt',
    honestyPassedStatus: 'Réussi',
    honestyCheckingStatus: 'Contrôle…',
    honestyTryOwnBtn: 'Essayer avec votre brief',

    loginBackHome: 'Retour à l’accueil',
    loginKicker: 'Choisissez votre parcours',
    loginTitle: 'Connexion à BriefReady',
    loginSubtitle:
      'Indiquez si vous préparez un brief projet en tant que client ou si vous clarifiez une demande entrante en tant que freelance ou startup.',
    loginClientTitle: 'Connexion Client',
    loginClientDesc:
      'Remplissez 6 champs obligatoires guidés, lancez le contrôle des manques et obtenez un brief prêt à partager.',
    loginClientPath: 'Parcours Client',
    loginFreelancerTitle: 'Connexion Freelance',
    loginFreelancerDesc:
      'Choisissez Freelance solo ou Petite startup, collez un message client, vérifiez les points clés et copiez brief + questions.',
    loginFreelancerPath: 'Parcours Freelance',
    loginSelected: 'Sélectionné',
    loginNameLabel: 'Votre nom (optionnel)',
    loginEmailLabel: 'E-mail professionnel (optionnel)',
    loginBrowserOnly: 'Session 100% navigateur — aucun compte ni mot de passe requis.',
    loginContinueClient: 'Continuer en tant que Client',
    loginContinueFreelancer: 'Continuer en tant que Freelance',

    formatKicker: 'Connexion Freelance · Connecté en tant que',
    formatSwitchToClient: 'Passer en Connexion Client',
    formatTitle: 'Choisissez votre format de brief',
    formatSubtitle:
      'Les deux formats utilisent exactement la même vérification de citations, checklist et questions priorisées.',
    formatSoloTitle: 'Freelance solo',
    formatSoloSub: 'Brief standard',
    formatSoloDesc:
      'Brief rapide couvrant Livrable, Pages/Périmètre, Fonctions, Contenu, Échéance, Budget, Révisions et Hébergement.',
    formatSoloCta: 'Ouvrir le Brief standard',
    formatStartupTitle: 'Petite startup',
    formatStartupSub: 'Format équipe',
    formatStartupDesc:
      'Tout le brief standard plus la coordination d’équipe : Chef de projet, Approbateurs, Responsable QA et Jalons.',
    formatStartupCta: 'Ouvrir le Format équipe',

    clientPathPrefix: 'Parcours Client · Connecté en tant que',
    clientHeading: 'Rédigez un brief client clair',
    clientSwitchFreelancer: 'Passer en Connexion Freelance',
    clientStep1Title: 'Boîte à besoins',
    clientStep1Sub: '6 champs obligatoires',
    clientStep2Title: 'Contrôle des manques',
    clientStep2Sub: 'Signale les lacunes à corriger',
    clientStep3Title: 'Brief complet',
    clientStep3Sub: 'Prêt à partager',
    clientReqDesc:
      'Complétez les 6 champs obligatoires ou utilisez les choix rapides. Notre vérification repère les détails flous.',
    clientLoadVague: 'Charger exemple flou',
    clientLoadComplete: 'Charger exemple complet',
    clientProjectType: 'Type de projet',
    clientProjectTitle: 'Titre du projet (optionnel)',
    clientClearFields: 'Effacer les champs',
    clientRunCheck: 'Lancer le contrôle des manques',
    clientBriefCompleteHeading: 'Brief complet — Prêt à partager',
    clientEditReqs: 'Modifier les besoins',
    clientCopyBrief: 'Copier le brief',
    clientCopiedBrief: 'Brief copié dans le presse-papiers',
    clientFindFreelancerBtn: 'Trouver un freelance pour ce brief',

    workspacePathPrefix: 'Parcours Freelance · Connecté en tant que',
    workspaceSoloTitle: 'Freelance solo — Espace brief standard',
    workspaceStartupTitle: 'Petite startup — Espace brief équipe',
    workspaceSoloPill: 'Freelance solo (Standard)',
    workspaceStartupPill: 'Petite startup (Équipe)',
    wsStep1Title: 'Coller le message client',
    wsStep1Sub: 'Un seul message',
    wsStep2Title: 'Ébauche de brief',
    wsStep2Sub: 'Confirmé, flou, manquant',
    wsStep3Title: 'Éditer et cocher',
    wsStep3Sub: 'Affiner et valider la checklist',
    wsStep4Title: 'Copier et envoyer',
    wsStep4Sub: 'Brief et questions classées',
    wsGuideLabel: 'Guide premier projet · 4 étapes vers votre brief brouillon',
    wsGuideHide: 'Masquer le guide',
    wsGuideShow: 'Afficher le guide en 4 étapes',
    wsGuideStep1Desc:
      'Collez un message WhatsApp ou un e-mail client dans le bloc 1 ci-dessus, ou cliquez sur un exemple pour tester aussitôt.',
    wsGuideStep2Desc:
      'Vérifiez les faits Confirmés, les termes Flous (« moderne », « ASAP ») et les Manquants. Cliquez une citation pour la surligner.',
    wsGuideStep3Desc:
      'Ouvrez Brief & Checklist pour ajuster le texte et cocher les livrables. Les points ouverts restent « To be confirmed ».',
    wsGuideStep4Desc:
      'Passez aux Questions client, choisissez le ton WhatsApp ou E-mail, puis copiez brief et questions en un clic.',
    sourceHeading: '1. Coller la demande & source originale',
    sourceSampleLabel: 'Ou charger un exemple',
    sourceGetBriefBtn: 'Générer l’ébauche de brief',
    sourceClearBtn: 'Effacer l’espace',
    sourcePrivacyNote: 'Votre texte ne quitte jamais cet appareil.',
    reviewHeading: '2. Brief, vérification & questions',
    reviewEmptyTitle: 'Votre ébauche de brief apparaîtra ici',
    reviewTabFindings: 'Résultats & vérification',
    reviewTabBrief: 'Brief & checklist',
    reviewTabQuestions: 'Questions client',
    reviewCopyBrief: 'Copier le brief',
    reviewCopyChecklist: 'Copier la checklist',
    reviewCopyQuestions: 'Copier les questions',
    reviewCopyFull: 'Copier tout le dossier',

    surveyTitle: 'Trouvez votre freelance',
    surveyDesc:
      'Vous hésitez ? Répondez à sept questions simples pour découvrir des profils exemples assortis de critères transparents.',
    surveyBack: 'Retour',
    surveySkip: 'Passer',
    surveyContinue: 'Continuer',
    surveySeeMatches: 'Voir les profils',
    surveyMatchesTitle: 'Vos profils correspondants',
    surveyEditAnswers: 'Modifier les réponses',
    surveyStartOver: 'Recommencer',

    faqKicker: 'Questions fréquentes',
    faqTitle: 'Réponses rapides avant de commencer',
    footerTagline: 'Clarifiez d’abord. Construisez une fois.',
    chatAskBtn: 'Poser une question',
    chatCloseBtn: 'Fermer l’aide',
    chatTitle: 'Aide BriefReady',
    chatSub: 'Réponses locales instantanées · Sans API',
    chatShouldHelp: 'Puis-je vous aider ?',
    chatYesHelp: 'Oui, aidez-moi',
    chatNotNow: 'Pas maintenant',
    chatPlaceholder: 'Posez une question...',
  },

  de: {
    navHowItWorks: 'So funktioniert’s',
    navHonestyProof: 'Live-Prüfung',
    navFindFreelancer: 'Freelancer finden',
    navFaq: 'FAQ',
    navLogin: 'Anmelden',
    navLogout: 'Abmelden',
    navSwitchRole: 'Rolle wechseln',
    navLexicon: 'Lexikon',
    navClientBrief: 'Kunden-Briefing',
    navFreelancerWorkspace: 'Freelancer-Bereich',
    languageLabel: 'Sprache',

    heroLine1Word1: 'Erst',
    heroLine1Word2: 'klären.',
    heroLine2Word1: 'Einmal',
    heroLine2Word2: 'bauen.',
    heroSubtitle:
      'Melde dich als Kunde an, um ein vollständiges 6-Felder-Briefing mit automatischer Lückenprüfung zu erstellen, oder als Freelancer / kleines Startup, um eine vage WhatsApp- oder E-Mail-Anfrage in geprüfte Fakten, Checklisten und Kundenfragen zu verwandeln.',
    heroPrimaryCta: 'Anmelden & starten',
    heroSecondaryCta: 'Freelancer finden',
    livePreviewTitle: 'Live-Ehrlichkeitsvorschau',
    tryMessageLabel: 'Nachricht testen:',
    marqueeHeader: 'Erkannt bevor Scope Creep entsteht',
    marqueeHoverHint: 'Zum Pausieren Maus bewegen',
    howStep1Title: 'Originalnachricht einfügen',
    howStep1Desc:
      'Füge eine WhatsApp-Nachricht, E-Mail oder Notiz ein. Wähle den Projekttyp und starte die lokale Prüfung.',
    howStep2Title: 'Jedes Zitat prüfen',
    howStep2Desc:
      'Sieh bestätigte Fakten, vage Begriffe und fehlende Angaben mit direkter Hervorhebung auf einen Blick.',
    howStep3Title: 'Briefing & Fragen kopieren',
    howStep3Desc:
      'Exportiere ein klares Briefing, eine Checkliste und priorisierte Fragen für WhatsApp oder E-Mail.',

    honestyTitle: 'Prüfe unsere Null-Annahmen-Engine live',
    honestyDescPrefix:
      'Viele Tools erfinden stillschweigend Seiten, Termine und Budgets. Starte unseren 6-Punkte-Audit für',
    honestyDescSuffix:
      '— inklusive eines simulierten gefälschten Zitats — und sieh jeden Schutz live bestehen.',
    honestyRunBtn: '6-Punkte-Audit starten',
    honestyRerunBtn: 'Audit erneut starten',
    honestyRunningBtn: '6 Prüfungen laufen…',
    honestyAuditedInput: 'Geprüfte Eingabe:',
    honestySimulatedForge: 'Simuliertes Fake-Zitat: „$5,000“',
    honestyReadyStatus: 'Bereit',
    honestyPassedStatus: 'Bestanden',
    honestyCheckingStatus: 'Prüfe…',
    honestyTryOwnBtn: 'Mit eigenem Briefing testen',

    loginBackHome: 'Zurück zur Startseite',
    loginKicker: 'Wähle deinen Arbeitsbereich',
    loginTitle: 'Bei BriefReady anmelden',
    loginSubtitle:
      'Wähle, ob du als Kunde ein Projektbriefing erstellst oder als Freelancer / Startup eine eingehende Anfrage klärst.',
    loginClientTitle: 'Kunden-Login',
    loginClientDesc:
      'Fülle 6 geführte Pflichtfelder aus, starte den Lücken-Check und erhalte ein teilbares Briefing.',
    loginClientPath: 'Kunden-Pfad',
    loginFreelancerTitle: 'Freelancer-Login',
    loginFreelancerDesc:
      'Wähle Solo-Freelancer oder Kleines Startup, füge eine Kundennachricht ein, prüfe Zitate und kopiere Briefing + Fragen.',
    loginFreelancerPath: 'Freelancer-Pfad',
    loginSelected: 'Ausgewählt',
    loginNameLabel: 'Dein Name (optional)',
    loginEmailLabel: 'Geschäftliche E-Mail (optional)',
    loginBrowserOnly: 'Nur Browser-Sitzung — kein Server oder Passwort erforderlich.',
    loginContinueClient: 'Weiter als Kunde',
    loginContinueFreelancer: 'Weiter als Freelancer',

    formatKicker: 'Freelancer-Login · Angemeldet als',
    formatSwitchToClient: 'Zum Kunden-Login wechseln',
    formatTitle: 'Wähle dein Briefing-Format',
    formatSubtitle:
      'Beide Pfade nutzen exakt dieselbe Zitatprüfung, Checkliste und Fragenliste. Du kannst jederzeit wechseln.',
    formatSoloTitle: 'Solo-Freelancer',
    formatSoloSub: 'Standard-Briefing',
    formatSoloDesc:
      'Schnelles Briefing für Leistung, Seiten/Umfang, Funktionen, Inhalte, Termin, Budget, Revisionen und Hosting.',
    formatSoloCta: 'Standard-Briefing öffnen',
    formatStartupTitle: 'Kleines Startup',
    formatStartupSub: 'Team-Briefing-Format',
    formatStartupDesc:
      'Alles aus dem Standard-Briefing plus Team-Koordination: Projektleitung, Freigaben, QA-Verantwortung und Meilensteine.',
    formatStartupCta: 'Team-Briefing öffnen',

    clientPathPrefix: 'Kunden-Pfad · Angemeldet als',
    clientHeading: 'Erstelle ein klares Kunden-Briefing',
    clientSwitchFreelancer: 'Zum Freelancer-Login wechseln',
    clientStep1Title: 'Anforderungsbox',
    clientStep1Sub: '6 Pflichtfelder',
    clientStep2Title: 'Lücken-Check',
    clientStep2Sub: 'Markiert offene Punkte sofort',
    clientStep3Title: 'Briefing fertig',
    clientStep3Sub: 'Bereit zum Teilen',
    clientReqDesc:
      'Fülle die 6 Pflichtfelder aus oder nutze die Schnellauswahl. Unsere Prüfung zeigt leere oder vage Angaben.',
    clientLoadVague: 'Vages Beispiel laden',
    clientLoadComplete: 'Vollständiges Beispiel laden',
    clientProjectType: 'Projekttyp',
    clientProjectTitle: 'Projekttitel (optional)',
    clientClearFields: 'Felder leeren',
    clientRunCheck: 'Lücken-Check starten',
    clientBriefCompleteHeading: 'Briefing fertig — Bereit zum Teilen',
    clientEditReqs: 'Angaben bearbeiten',
    clientCopyBrief: 'Briefing kopieren',
    clientCopiedBrief: 'Briefing in Zwischenablage kopiert',
    clientFindFreelancerBtn: 'Freelancer für dieses Briefing finden',

    workspacePathPrefix: 'Freelancer-Pfad · Angemeldet als',
    workspaceSoloTitle: 'Solo-Freelancer — Standard-Briefing',
    workspaceStartupTitle: 'Kleines Startup — Team-Briefing',
    workspaceSoloPill: 'Solo-Freelancer (Standard)',
    workspaceStartupPill: 'Kleines Startup (Team)',
    wsStep1Title: 'Kundenanfrage einfügen',
    wsStep1Sub: 'Eine Nachricht hinein',
    wsStep2Title: 'Entwurfs-Briefing',
    wsStep2Sub: 'Bestätigt, unklar, fehlend',
    wsStep3Title: 'Bearbeiten & abhaken',
    wsStep3Sub: 'Entwurf & Checkliste prüfen',
    wsStep4Title: 'Kopieren & senden',
    wsStep4Sub: 'Briefing plus Top-Fragen',
    wsGuideLabel: 'Einsteiger-Guide für Freelancer · 4 Schritte zum Entwurf',
    wsGuideHide: 'Guide ausblenden',
    wsGuideShow: '4-Schritte-Guide zeigen',
    wsGuideStep1Desc:
      'Füge eine WhatsApp-Nachricht oder E-Mail deines Kunden in Feld 1 ein – oder wähle ein Beispiel für den Schnellstart.',
    wsGuideStep2Desc:
      'Prüfe Bestätigtes, Unklares („modern“, „ASAP“) und Fehlendes. Klicke auf ein Zitat, um es im Originaltext hervorzuheben.',
    wsGuideStep3Desc:
      'Öffne Briefing & Checkliste, passe Formulierungen an und hake Lieferobjekte ab. Offenes bleibt sicher „To be confirmed“.',
    wsGuideStep4Desc:
      'Wechsle zu Kundenfragen, wähle WhatsApp- oder E-Mail-Ton und kopiere Briefing samt Top-Fragen mit einem Klick.',
    sourceHeading: '1. Anfrage einfügen & Originalquelle',
    sourceSampleLabel: 'Oder Beispielanfrage laden',
    sourceGetBriefBtn: 'Briefing-Entwurf erstellen',
    sourceClearBtn: 'Bereich leeren',
    sourcePrivacyNote: 'Dein Text verlässt dieses Gerät niemals.',
    reviewHeading: '2. Briefing-Entwurf, Prüfung & Fragen',
    reviewEmptyTitle: 'Dein ehrlicher Briefing-Entwurf erscheint hier',
    reviewTabFindings: 'Befunde & Prüfung',
    reviewTabBrief: 'Briefing & Checkliste',
    reviewTabQuestions: 'Kundenfragen',
    reviewCopyBrief: 'Briefing kopieren',
    reviewCopyChecklist: 'Checkliste kopieren',
    reviewCopyQuestions: 'Kundenfragen kopieren',
    reviewCopyFull: 'Komplettpaket kopieren',

    surveyTitle: 'Finde deinen Freelancer',
    surveyDesc:
      'Unsicher, wen du ansprechen sollst? Beantworte bis zu sieben Fragen und sieh transparent passende Beispielprofile.',
    surveyBack: 'Zurück',
    surveySkip: 'Überspringen',
    surveyContinue: 'Weiter',
    surveySeeMatches: 'Treffer ansehen',
    surveyMatchesTitle: 'Deine Treffer',
    surveyEditAnswers: 'Antworten ändern',
    surveyStartOver: 'Neu starten',

    faqKicker: 'Häufige Fragen',
    faqTitle: 'Schnelle Antworten vor dem Start',
    footerTagline: 'Erst klären. Einmal bauen.',
    chatAskBtn: 'Frage stellen',
    chatCloseBtn: 'Hilfe schließen',
    chatTitle: 'BriefReady Hilfe',
    chatSub: 'Sofortige lokale Antworten · Keine externe API',
    chatShouldHelp: 'Soll ich dir helfen?',
    chatYesHelp: 'Ja, hilf mir',
    chatNotNow: 'Nicht jetzt',
    chatPlaceholder: 'Stelle eine Frage...',
  },
};

export function getTranslation(lang: AppLanguage): TranslationDict {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

export function isSupportedLanguage(code: string): code is AppLanguage {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

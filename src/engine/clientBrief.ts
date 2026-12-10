import { DEFAULT_LEXICON } from './lexicon';
import { DRAFT_NOTICE, LexiconTerm, PROJECT_TYPE_LABELS, ProjectType } from './types';

export interface ClientRequirements {
  projectType: ProjectType;
  projectTitle: string;
  // 6 Mandatory Fields
  goalAndOverview: string;
  pagesAndScope: string;
  coreFeatures: string;
  contentOwner: string;
  targetDeadline: string;
  budgetRange: string;
  // Optional helpful context
  designReferences: string;
  hostingAndConstraints: string;
}

export type MandatoryFieldKey =
  | 'goalAndOverview'
  | 'pagesAndScope'
  | 'coreFeatures'
  | 'contentOwner'
  | 'targetDeadline'
  | 'budgetRange';

export interface MandatoryFieldMeta {
  key: MandatoryFieldKey;
  number: number;
  label: string;
  prompt: string;
  placeholder: string;
  hint: string;
}

export const CLIENT_MANDATORY_FIELDS: MandatoryFieldMeta[] = [
  {
    key: 'goalAndOverview',
    number: 1,
    label: 'Project Goal & Overview',
    prompt: 'What are you building and who is it for?',
    placeholder: 'e.g., A marketing website for our 2-doctor dental clinic in Pune to help patients book visits.',
    hint: 'Include your business type and primary goal.',
  },
  {
    key: 'pagesAndScope',
    number: 2,
    label: 'Pages / Core Deliverables',
    prompt: 'Which exact pages, screens, or items do you need in Version 1?',
    placeholder: 'e.g., 5 pages: Home, Services, Doctors, Pricing, and Contact.',
    hint: 'List a concrete count or exact names rather than "a few pages".',
  },
  {
    key: 'coreFeatures',
    number: 3,
    label: 'Must-Have Features',
    prompt: 'What key actions should visitors or users be able to complete?',
    placeholder: 'e.g., Appointment inquiry form, clickable WhatsApp button, and Google Maps embed.',
    hint: 'Focus on Version 1 must-haves; list nice-to-haves separately.',
  },
  {
    key: 'contentOwner',
    number: 4,
    label: 'Content & Asset Ownership',
    prompt: 'Who will supply text copy, photos, logo, and by when?',
    placeholder: 'e.g., Our clinic team will share doctor photos, service text, and logo by 2 May 2026.',
    hint: 'Clarifies dependencies before work begins.',
  },
  {
    key: 'targetDeadline',
    number: 5,
    label: 'Target Launch Date / Timeline',
    prompt: 'What concrete calendar date or duration are you aiming for?',
    placeholder: 'e.g., Live by 25 May 2026 (about 3 weeks from kickoff).',
    hint: 'Avoid vague cues like "ASAP", "quickly", or "jaldi".',
  },
  {
    key: 'budgetRange',
    number: 6,
    label: 'Budget Range',
    prompt: 'What realistic budget band have you set aside?',
    placeholder: 'e.g., ₹50,000 – ₹70,000 (or $800 – $1,200).',
    hint: 'Include a real numeric range rather than "budget friendly" or "affordable".',
  },
];

export interface ClientFieldIssue {
  fieldKey: MandatoryFieldKey;
  fieldLabel: string;
  severity: 'missing' | 'unclear';
  flaggedTerms: string[];
  message: string;
}

export interface ClientCheckResult {
  totalMandatory: number;
  confirmedCount: number;
  missingCount: number;
  unclearCount: number;
  issues: ClientFieldIssue[];
  fieldStatus: Record<MandatoryFieldKey, 'confirmed' | 'unclear' | 'missing'>;
  isComplete: boolean;
}

export function createEmptyClientRequirements(): ClientRequirements {
  return {
    projectType: 'website',
    projectTitle: '',
    goalAndOverview: '',
    pagesAndScope: '',
    coreFeatures: '',
    contentOwner: '',
    targetDeadline: '',
    budgetRange: '',
    designReferences: '',
    hostingAndConstraints: '',
  };
}

export const SAMPLE_CLIENT_COMPLETE: ClientRequirements = {
  projectType: 'website',
  projectTitle: 'BrightSmile Dental Clinic Website',
  goalAndOverview:
    'A 5-page informational website for our 2-doctor dental clinic in Pune so local patients can view treatments and book an appointment.',
  pagesAndScope: '5 pages: Home, Treatments, Doctors, Pricing, and Contact.',
  coreFeatures:
    'Appointment request form sent to our clinic email, WhatsApp click-to-chat button, and clinic map embed.',
  contentOwner:
    'Clinic manager will supply doctor headshots, treatment descriptions, and logo files before design starts.',
  targetDeadline: 'Target launch: 28 May 2026 (3 weeks from kickoff).',
  budgetRange: '₹55,000 – ₹70,000',
  designReferences: 'Clean clinic layout similar to local healthcare sites; light background with high-contrast text.',
  hostingAndConstraints: 'We already own our domain on GoDaddy; open to Webflow or static React hosting.',
};

export const SAMPLE_CLIENT_INCOMPLETE: ClientRequirements = {
  projectType: 'website',
  projectTitle: 'New Business Website',
  goalAndOverview: 'Need a modern website for my business.',
  pagesAndScope: 'A few simple pages.',
  coreFeatures: '',
  contentOwner: '',
  targetDeadline: 'Need it quickly / ASAP',
  budgetRange: 'Keep it budget friendly',
  designReferences: '',
  hostingAndConstraints: '',
};

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findVagueTermsInText(text: string, lexicon: LexiconTerm[]): LexiconTerm[] {
  const enabled = [...lexicon]
    .filter((t) => t.enabled && t.term.trim().length > 0)
    .sort((a, b) => b.term.length - a.term.length);

  const matched: LexiconTerm[] = [];
  const occupied: Array<[number, number]> = [];

  for (const entry of enabled) {
    const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(entry.term.trim())}(?![A-Za-z0-9])`, 'gi');
    const m = re.exec(text);
    if (!m) continue;
    const start = m.index;
    const end = start + m[0].length;
    if (occupied.some(([s, e]) => start < e && end > s)) continue;
    occupied.push([start, end]);
    matched.push(entry);
  }
  return matched;
}

// Non-answer / self-intro / greeting / filler / gibberish patterns
const SELF_INTRO_PATTERN =
  /^(?:hi|hello|hey|namaste)?[\s,!.-]*(?:my name is|i am|i'm|im|this is|mera naam|myself)\b/i;

const PURE_GREETING_OR_FILLER =
  /^(?:hi|hello|hey|yo|namaste|ok|okay|yes|no|na|n\/a|none|nothing|nil|null|tbd|idk|test|testing|demo|sample|asdf+|qwerty|xyz|abc|lorem ipsum|not sure|no idea|don'?t know|dont know|whatever|anything|same|etc|\.+|-+|\?+|!+)$/i;

const GOAL_DELIVERABLE_PATTERN =
  /\b(?:web\s?site|site|web\s?app|webapp|mobile\s?app|app|ios|android|store|e-?commerce|ecommerce|shop|landing\s?page|portfolio|logo|brand(?:ing)?|identity|dashboard|portal|blog|copy(?:writing)?|content|brochure|platform|system|tool|crm|saas|software|marketplace|directory|booking|redesign|revamp|ui|ux|design|pitch\s?deck|newsletter|course|cms|clinic|business|company|startup|agency|restaurant|cafe|salon|school|studio|hospital|hotel|firm|service|product|consulting|freelance)\b/i;

const GOAL_PURPOSE_OR_AUDIENCE_PATTERN =
  /\b(?:for|to|so|help|helping|let|allow|enable|sell|book|showcase|promote|attract|convert|manage|track|customers?|clients?|patients?|users?|visitors?|students?|buyers?|members?|teams?|staff|leads?|orders?|bookings?|appointments?|inquir(?:y|ies)|sales?|brand|local|online|small|b2b|b2c)\b/i;

const PAGES_SCOPE_PATTERN =
  /\b(?:\d+\s*(?:pages?|screens?|views?|sections?|posts?|articles?|emails?|logos?|concepts?|slides?|deliverables?|modules?|templates?|items?)|home(?:page)?|about|services?|contact|pricing|plans?|blog|faq|portfolio|work|projects?|case\s?stud(?:y|ies)|checkout|cart|shop|store|catalog|products?|login|sign\s?up|register|profile|account|dashboard|admin|onboarding|settings?|landing|hero|menu|gallery|testimonials?|reviews?|doctors?|treatments?|team|careers?|booking|schedule|logo|wordmark|color\s?palette|typography|guidelines?|brand\s?book|wireframes?|mockups?|prototypes?|banner|brochure|deck|slides?|copy|articles?|posts?|pages?|screens?|sections?)\b/i;

const FEATURES_PATTERN =
  /\b(?:form|contact|booking|appointment|whatsapp|chat|live\s?chat|map|maps|embed|search|filter|sort|login|sign\s?in|sign\s?up|auth|oauth|payment|pay|stripe|razorpay|upi|paypal|checkout|cart|cms|admin|panel|blog|newsletter|email|sms|notification|calendar|schedule|upload|download|pdf|analytics|seo|multilingual|language|dark\s?mode|responsive|mobile|api|integration|webhook|sync|crm|hubspot|zoho|review|rating|gallery|video|slider|carousel|calculator|quote|estimate|dashboard|export|csv|report|table|social|share|button|cta|click-to-call|call|navigation|menu|order|tracking|subscription|membership|role|permission|invoice|static|informational|brochure-only|read-only|no\s+backend|no\s+login|lead\s?capture|inquiry|enquiry)\b/i;

const CONTENT_OWNER_WHO_PATTERN =
  /\b(?:client|i\s+will|i'll|ill|we\s+will|we'll|our\s+team|my\s+team|our\s+staff|our\s+marketing|manager|founder|owner|freelancer|designer|developer|writer|copywriter|agency|studio|you\s+will|you'll|your\s+team|in-?house|internal|provided\s+by|supplied\s+by|shared\s+by|handled\s+by|we\s+have|i\s+have|already\s+have|stock|both|shared|jointly|myself|me|us|team)\b/i;

const CONTENT_OWNER_WHAT_PATTERN =
  /\b(?:text|copy|content|photo|photos|image|images|picture|pictures|logo|brand|branding|asset|assets|video|videos|draft|file|files|write|writing|copywriting|headshot|headshots|description|descriptions|material|doc|docs|kit|stock|media|everything|all\s+assets|all\s+content|guidelines|colors|fonts)\b/i;

const CONCRETE_MONTH_PATTERN =
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;

const YEAR_PATTERN = /\b20\d{2}\b/;

const CONCRETE_DURATION_OR_FULL_DATE_PATTERN =
  /(?:\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b|\b\d+\s*(?:[-–to]+\s*\d+\s*)?(?:days?|weeks?|wks?|months?|mos?)\b|\b(?:q[1-4]\s*20\d{2}|end\s+of\s+(?:the\s+)?(?:week|month|quarter)|next\s+(?:week|month|monday|tuesday|wednesday|thursday|friday))\b)/i;

const CONCRETE_DEADLINE_PATTERN =
  /(?:\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b.*\b20\d{2}\b|\b20\d{2}\b.*\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b|\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b|\b\d+\s*(?:[-–to]+\s*\d+\s*)?(?:days?|weeks?|wks?|months?|mos?)\b|\b(?:q[1-4]\s*20\d{2}|end\s+of\s+(?:the\s+)?(?:week|month|quarter)|next\s+(?:week|month|monday|tuesday|wednesday|thursday|friday))\b)/i;

const CONCRETE_BUDGET_PATTERN =
  /(?:(?:₹|rs\.?|inr|\$|usd|€|eur|£|gbp)\s*\d[\d,]*(?:\.\d+)?\s*[kmb]?\b|\b\d[\d,]*(?:\.\d+)?\s*(?:k|lakh|lakhs|lac|thousand|million|inr|usd|eur|gbp|rs\.?|rupees?|dollars?)\b|\b\d{2,}[\d,]*\s*[-–to]+\s*(?:₹|rs\.?|\$|€|£)?\s*\d{2,}[\d,]*(?:k)?\b)/i;

/**
 * Generates contextual, concrete completion suggestions when a user writes
 * a short phrase in "Project Goal & Overview".
 */
export function getGoalSuggestions(
  input: string,
  projectType: ProjectType
): string[] {
  const clean = input.trim().replace(/[.!?]+$/, '');
  if (clean.length < 2 || clean.length > 75) return [];
  if (SELF_INTRO_PATTERN.test(clean) || PURE_GREETING_OR_FILLER.test(clean)) return [];

  const lower = clean.toLowerCase();

  // Extract a clean subject/business phrase by stripping generic leading verbs/articles
  const subject = clean
    .replace(/^(?:i\s+(?:want|need)|we\s+(?:want|need)|build|create|make|design|develop|looking\s+for)\s+/i, '')
    .replace(/^(?:a|an|the|my|our)\s+/i, '')
    .trim();

  const noun =
    projectType === 'mobile_app'
      ? 'mobile app'
      : projectType === 'design_branding'
        ? 'brand identity and logo package'
        : projectType === 'content_copy'
          ? 'website copy and content package'
          : projectType === 'general'
            ? 'project'
            : 'website';

  // Domain-specific smart suggestions when common keywords are detected
  if (/\b(?:clinic|dental|doctor|hospital|medical|health|physio)\b/.test(lower)) {
    const entity = subject || 'our clinic';
    return [
      `A 5-page website for ${entity} so local patients can view treatments and book appointments.`,
      `A mobile-friendly website for ${entity} showcasing doctor profiles, timings, and a WhatsApp inquiry button.`,
      `A booking-focused landing page for ${entity} to help new patients schedule consultations.`,
    ];
  }
  if (/\b(?:shop|store|ecom|e-?commerce|bakery|cafe|restaurant|food|boutique|clothing|jewel|product)\b/.test(lower)) {
    const entity = subject || 'our store';
    return [
      `An online store website for ${entity} so customers can browse products and place orders online.`,
      `A catalog website for ${entity} displaying items, pricing, and a WhatsApp order button.`,
      `A 5-page business website for ${entity} to attract local customers and showcase bestsellers.`,
    ];
  }
  if (/\b(?:portfolio|personal|resume|freelance|photographer|architect|artist|designer)\b/.test(lower)) {
    return [
      `A personal portfolio website to showcase selected work, client case studies, and a contact form for inquiries.`,
      `A 4-page portfolio site highlighting services, past projects, testimonials, and a booking link.`,
      `A single-page portfolio site for sharing work samples with potential clients and recruiters.`,
    ];
  }
  if (/\b(?:gym|fitness|yoga|coach|trainer|salon|spa)\b/.test(lower)) {
    const entity = subject || 'our studio';
    return [
      `A 5-page website for ${entity} so members can view plans, class schedules, and book a trial session.`,
      `A lead-generation website for ${entity} with pricing tiers, trainer bios, and WhatsApp booking.`,
      `A mobile-friendly site for ${entity} to convert local visitors into consultation bookings.`,
    ];
  }
  if (/\b(?:app|ios|android|mobile|delivery|booking|tracker|saas|dashboard)\b/.test(lower) || projectType === 'mobile_app') {
    const topic = subject || 'customer bookings';
    return [
      `A ${noun} for ${topic} so users can sign in, browse options, and complete bookings easily.`,
      `A version-1 ${noun} for ${topic} focused on core customer onboarding, tracking, and notifications.`,
      `An MVP ${noun} for ${topic} built for our initial group of customers and internal team.`,
    ];
  }
  if (projectType === 'design_branding' || /\b(?:logo|brand|branding|identity|packaging)\b/.test(lower)) {
    const topic = subject || 'our business';
    return [
      `A complete logo and brand identity guide (colors, typography, and social templates) for ${topic} targeting our core customers.`,
      `A fresh visual redesign and logo system for ${topic} to build recognition across web and print.`,
      `A startup branding kit for ${topic} ready for website launch and client pitch decks.`,
    ];
  }
  if (projectType === 'content_copy' || /\b(?:copy|blog|article|seo|content|writing)\b/.test(lower)) {
    const topic = subject || 'our business';
    return [
      `Conversion-focused website copy for ${topic} so visitors clearly understand services and submit inquiries.`,
      `SEO-ready blog articles and service page copy for ${topic} aimed at attracting organic leads.`,
      `Clear landing-page messaging and email sequence for ${topic} ahead of our upcoming launch.`,
    ];
  }

  // General dynamic fallback that wraps the user's exact short phrase naturally
  const alreadyMentionsDeliverable = GOAL_DELIVERABLE_PATTERN.test(subject);
  if (alreadyMentionsDeliverable) {
    return [
      `A 5-page ${subject} so customers can explore services, see pricing, and submit inquiries.`,
      `A mobile-friendly ${subject} built to showcase our offerings and generate local leads.`,
      `A conversion-focused ${subject} for our target audience with clear calls to action.`,
    ];
  }

  return [
    `A 5-page ${noun} for ${subject} so customers can view services and submit inquiries.`,
    `A mobile-friendly ${noun} for ${subject} to showcase offerings, pricing, and contact details.`,
    `A launch-ready ${noun} for ${subject} focused on helping visitors book or get in touch.`,
  ];
}

function countRealWords(text: string): number {
  const words = text.match(/[A-Za-z0-9]+/g) || [];
  return words.filter((w) => w.length >= 2 || /\d/.test(w)).length;
}

function isGibberishOrRepeated(text: string): boolean {
  const stripped = text.replace(/[^A-Za-z0-9]/g, '');
  if (stripped.length === 0) return true;
  if (/^(.)\1{3,}$/.test(stripped)) return true;
  const alphaOnly = text.replace(/[^A-Za-z]/g, '');
  if (alphaOnly.length >= 6 && !/[aeiouy]/i.test(alphaOnly)) return true;
  return false;
}

function isIrrelevantSelfIntro(text: string): boolean {
  if (!SELF_INTRO_PATTERN.test(text)) return false;
  // Allow only if the user ALSO wrote real project substance alongside the intro
  const hasRealSubstance =
    GOAL_DELIVERABLE_PATTERN.test(text) ||
    PAGES_SCOPE_PATTERN.test(text) ||
    FEATURES_PATTERN.test(text) ||
    CONCRETE_BUDGET_PATTERN.test(text) ||
    CONCRETE_DEADLINE_PATTERN.test(text);
  return !hasRealSubstance;
}

/**
 * Deterministic Missing-info check for the Client 6-mandatory-field Requirements Box.
 * Flags empty fields as Missing, and catches non-answers, introductions ("My name is ..."),
 * gibberish, vague terms, missing year on dates, or entries that do not answer the field.
 */
export function checkClientRequirements(
  req: ClientRequirements,
  lexicon: LexiconTerm[] = DEFAULT_LEXICON
): ClientCheckResult {
  const issues: ClientFieldIssue[] = [];
  const fieldStatus = {} as Record<MandatoryFieldKey, 'confirmed' | 'unclear' | 'missing'>;

  for (const field of CLIENT_MANDATORY_FIELDS) {
    const val = (req[field.key] || '').trim();

    if (val.length === 0) {
      fieldStatus[field.key] = 'missing';
      issues.push({
        fieldKey: field.key,
        fieldLabel: field.label,
        severity: 'missing',
        flaggedTerms: [],
        message: `${field.label} is required. ${field.hint}`,
      });
      continue;
    }

    // 1. Universal check: self-introductions with no project info (e.g. "My name is Aditya")
    if (isIrrelevantSelfIntro(val)) {
      fieldStatus[field.key] = 'unclear';
      issues.push({
        fieldKey: field.key,
        fieldLabel: field.label,
        severity: 'unclear',
        flaggedTerms: [],
        message: `This looks like an introduction rather than an answer for "${field.label}". ${field.prompt} (${field.placeholder})`,
      });
      continue;
    }

    // 2. Universal check: pure greetings, placeholder words, or gibberish
    if (PURE_GREETING_OR_FILLER.test(val) || isGibberishOrRepeated(val)) {
      fieldStatus[field.key] = 'unclear';
      issues.push({
        fieldKey: field.key,
        fieldLabel: field.label,
        severity: 'unclear',
        flaggedTerms: [],
        message: `This doesn't provide usable project details for "${field.label}". ${field.hint}`,
      });
      continue;
    }

    const vagueHits = findVagueTermsInText(val, lexicon);
    const wordCount = countRealWords(val);

    // 3. Field-specific semantic checks
    if (field.key === 'budgetRange') {
      if (!CONCRETE_BUDGET_PATTERN.test(val)) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message:
            'Add a concrete numeric budget range with currency or units (e.g., ₹50,000 – ₹70,000 or $800 – $1,200) so freelancers can scope accurately.',
        });
        continue;
      }
    } else if (field.key === 'targetDeadline') {
      const mentionsMonthWithoutYear =
        CONCRETE_MONTH_PATTERN.test(val) &&
        !YEAR_PATTERN.test(val) &&
        !CONCRETE_DURATION_OR_FULL_DATE_PATTERN.test(val);
      if (mentionsMonthWithoutYear) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'Please include the year (or pick an exact date from the calendar above) so the deadline is unambiguous — e.g., "25 May 2026".',
        });
        continue;
      }
      if (!CONCRETE_DEADLINE_PATTERN.test(val)) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message:
            'Pick a date from the calendar above or include a specific date with year / duration (e.g., "25 May 2026" or "3–4 weeks from kickoff").',
        });
        continue;
      }
    } else if (field.key === 'goalAndOverview') {
      if (vagueHits.length > 0 && val.length < 95) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message: `Contains vague wording (${vagueHits.map((v) => `"${v.term}"`).join(', ')}). ${vagueHits[0].reason}`,
        });
        continue;
      }
      const hasDeliverable = GOAL_DELIVERABLE_PATTERN.test(val);
      const hasPurposeOrAudience = GOAL_PURPOSE_OR_AUDIENCE_PATTERN.test(val);
      if (!hasDeliverable || wordCount < 4) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'State clearly what you are building and who it is for (e.g., "A 5-page website for our dental clinic in Pune so patients can book visits").',
        });
        continue;
      }
      if (!hasPurposeOrAudience && wordCount < 7) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'Add who the project is for or what outcome you want (e.g., "...for our local bakery so customers can view the menu and place orders").',
        });
        continue;
      }
    } else if (field.key === 'pagesAndScope') {
      if (vagueHits.length > 0 && val.length < 95) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message: `Contains vague wording (${vagueHits.map((v) => `"${v.term}"`).join(', ')}). ${vagueHits[0].reason}`,
        });
        continue;
      }
      if (!PAGES_SCOPE_PATTERN.test(val) || wordCount < 2) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'Name the specific pages, screens, or exact deliverable count needed in Version 1 (e.g., "5 pages: Home, Services, About, Pricing, Contact").',
        });
        continue;
      }
    } else if (field.key === 'coreFeatures') {
      if (vagueHits.length > 0 && val.length < 95) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message: `Contains vague wording (${vagueHits.map((v) => `"${v.term}"`).join(', ')}). ${vagueHits[0].reason}`,
        });
        continue;
      }
      if (!FEATURES_PATTERN.test(val) || wordCount < 2) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'List at least one concrete visitor action, feature, or integration (e.g., "Appointment form, clickable WhatsApp button, and Google Maps embed").',
        });
        continue;
      }
    } else if (field.key === 'contentOwner') {
      if (vagueHits.length > 0 && val.length < 95) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: vagueHits.map((v) => v.term),
          message: `Contains vague wording (${vagueHits.map((v) => `"${v.term}"`).join(', ')}). ${vagueHits[0].reason}`,
        });
        continue;
      }
      const hasWho = CONTENT_OWNER_WHO_PATTERN.test(val);
      const hasWhat = CONTENT_OWNER_WHAT_PATTERN.test(val);
      if (!hasWho || (!hasWhat && wordCount < 5)) {
        fieldStatus[field.key] = 'unclear';
        issues.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          severity: 'unclear',
          flaggedTerms: [],
          message:
            'Specify who will supply copy, photos, and logo (e.g., "Our team will provide text, photos, and logo before design starts" or "Freelancer to write copy").',
        });
        continue;
      }
    }

    // 4. Catch any remaining short vague entries on budget/deadline too
    if (vagueHits.length > 0 && val.length < 95) {
      fieldStatus[field.key] = 'unclear';
      issues.push({
        fieldKey: field.key,
        fieldLabel: field.label,
        severity: 'unclear',
        flaggedTerms: vagueHits.map((v) => v.term),
        message: `Contains vague wording (${vagueHits.map((v) => `"${v.term}"`).join(', ')}). ${vagueHits[0].reason}`,
      });
      continue;
    }

    fieldStatus[field.key] = 'confirmed';
  }

  const missingCount = issues.filter((i) => i.severity === 'missing').length;
  const unclearCount = issues.filter((i) => i.severity === 'unclear').length;
  const confirmedCount = CLIENT_MANDATORY_FIELDS.length - missingCount - unclearCount;

  return {
    totalMandatory: CLIENT_MANDATORY_FIELDS.length,
    confirmedCount,
    missingCount,
    unclearCount,
    issues,
    fieldStatus,
    isComplete: missingCount === 0 && unclearCount === 0,
  };
}

export function formatClientCompleteBrief(
  req: ClientRequirements,
  format: 'md' | 'txt' = 'txt'
): string {
  const title = req.projectTitle.trim() || `${PROJECT_TYPE_LABELS[req.projectType]} Project Brief`;
  const header = format === 'md' ? `# ${title}` : `${title.toUpperCase()}`;
  const notice = format === 'md' ? `> ${DRAFT_NOTICE}` : `NOTE: ${DRAFT_NOTICE}`;

  const rows: Array<[string, string]> = [
    ['Project Type', PROJECT_TYPE_LABELS[req.projectType]],
    ['1. Project Goal & Overview', req.goalAndOverview.trim() || 'To be confirmed'],
    ['2. Pages / Core Deliverables', req.pagesAndScope.trim() || 'To be confirmed'],
    ['3. Must-Have Features', req.coreFeatures.trim() || 'To be confirmed'],
    ['4. Content & Asset Ownership', req.contentOwner.trim() || 'To be confirmed'],
    ['5. Target Launch Date / Timeline', req.targetDeadline.trim() || 'To be confirmed'],
    ['6. Budget Range', req.budgetRange.trim() || 'To be confirmed'],
  ];

  if (req.designReferences.trim()) {
    rows.push(['Design References', req.designReferences.trim()]);
  }
  if (req.hostingAndConstraints.trim()) {
    rows.push(['Hosting / Platform Notes', req.hostingAndConstraints.trim()]);
  }

  const formattedRows = rows.map(([k, v]) =>
    format === 'md' ? `- **${k}:** ${v}` : `${k}: ${v}`
  );

  return [header, '', notice, '', ...formattedRows].join('\n');
}

const BRIEF_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Returns today's calendar date in local time (YYYY-MM-DD), avoiding UTC off-by-one shifts.
 */
export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatCalendarDateToBriefText(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
  return `Target launch: ${day} ${BRIEF_MONTH_NAMES[monthIdx]} ${year}`;
}

/**
 * Extracts a YYYY-MM-DD date from ISO, "25 May 2026", or "May 25, 2026" text.
 */
export function extractIsoDateIfPresent(text: string): string {
  const isoMatch = text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (isoMatch) return isoMatch[0];

  const monthToken =
    'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';

  const dayFirst = text.match(
    new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthToken}),?\\s+(20\\d{2})\\b`, 'i')
  );
  if (dayFirst) {
    const dayNum = Number(dayFirst[1]);
    if (dayNum >= 1 && dayNum <= 31) {
      const mKey = dayFirst[2].slice(0, 3).toLowerCase();
      const idx = BRIEF_MONTH_NAMES.findIndex((m) => m.slice(0, 3).toLowerCase() === mKey);
      if (idx !== -1) {
        return `${dayFirst[3]}-${String(idx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      }
    }
  }

  const monthFirst = text.match(
    new RegExp(`\\b(${monthToken})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d{2})\\b`, 'i')
  );
  if (monthFirst) {
    const dayNum = Number(monthFirst[2]);
    if (dayNum >= 1 && dayNum <= 31) {
      const mKey = monthFirst[1].slice(0, 3).toLowerCase();
      const idx = BRIEF_MONTH_NAMES.findIndex((m) => m.slice(0, 3).toLowerCase() === mKey);
      if (idx !== -1) {
        return `${monthFirst[3]}-${String(idx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      }
    }
  }

  return '';
}

/**
 * Toggles a quick-chip item inside a comma-separated client field (handling leading "and " / "& " cleanly).
 */
export function toggleCommaListItem(
  current: string,
  item: string,
  options: {
    isCountedPagesField: boolean;
    projectType: ProjectType;
  }
): string {
  const trimmed = current.trim();
  const lowerItem = item.toLowerCase();
  const stripped = options.isCountedPagesField
    ? trimmed.replace(/^\d+\s+(?:pages?|screens?|deliverables?|items?)\s*:\s*/i, '')
    : trimmed;

  const parts = stripped
    .split(/,\s*/)
    .map((s) => s.replace(/^(?:and|&)\s+/i, '').replace(/\.$/, '').trim())
    .filter(Boolean);

  const exists = parts.some((p) => p.toLowerCase() === lowerItem);
  const nextParts = exists
    ? parts.filter((p) => p.toLowerCase() !== lowerItem)
    : [...parts, item];

  if (nextParts.length === 0) {
    return '';
  }

  if (options.isCountedPagesField) {
    const unit =
      options.projectType === 'website'
        ? nextParts.length === 1
          ? 'page'
          : 'pages'
        : options.projectType === 'mobile_app'
          ? nextParts.length === 1
            ? 'screen'
            : 'screens'
          : nextParts.length === 1
            ? 'deliverable'
            : 'deliverables';
    return `${nextParts.length} ${unit}: ${nextParts.join(', ')}.`;
  }

  return `${nextParts.join(', ')}.`;
}


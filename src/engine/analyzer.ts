import { DEFAULT_LEXICON } from './lexicon';
import {
  AnalysisResult,
  ClientQuestion,
  Finding,
  FindingCategory,
  LexiconTerm,
  ProjectType,
  TextSegment,
} from './types';
import {
  applyVerificationGate,
  buildChecklistFromBrief,
  buildDraftBriefFromFindings,
  computeIntegrityStats,
} from './verification';

export interface ClauseSpan {
  text: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Deterministic sentence/clause segmenter preserving exact character offsets in originalText.
 */
export function segmentClauses(originalText: string): ClauseSpan[] {
  const spans: ClauseSpan[] = [];
  if (!originalText) return spans;

  const regex = /[^.!?\n;]+[.!?\n;]?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(originalText)) !== null) {
    const raw = match[0];
    const leadingWs = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (trimmed.length === 0) continue;

    const startIndex = match.index + leadingWs;
    const endIndex = startIndex + trimmed.length;
    spans.push({
      text: originalText.slice(startIndex, endIndex),
      startIndex,
      endIndex,
    });
  }
  return spans;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface RawMatch {
  quote: string;
  startIndex: number;
  endIndex: number;
  category: FindingCategory;
  label: string;
  detail: string;
  status: 'confirmed' | 'unclear';
  flagReason?: string;
  isExclusion?: boolean;
}

export interface NegationContext {
  cue: string;
  extendedStart: number;
  extendedEnd: number;
}

const LIMIT_PREFIX_REGEX =
  /\b(?:no\s+more\s+than|not\s+more\s+than|at\s+most|up\s+to)\s*$/i;

const LIMIT_MASK_REGEX = /\b(?:no|not)\s+more\s+than\b/gi;

const POSITIVE_RESET_REGEX =
  /(?:,\s*(?:with|just|only|but|however|instead|plus|also|include|including|add|keep|(?:we|i)\s+(?:need|want|would\s+like)|and\s+(?:we|i)\s+(?:need|want|do\s+need))\b|\b(?:but|however|instead)\s+|(?:nahi\s+chahiye|nahi\s+chahie|zaroorat\s+nahi|not\s+needed|not\s+required)\s*,)/gi;

const PRE_NEGATION_REGEX =
  /\b(?:do\s+not\s+need|don't\s+need|dont\s+need|does\s+not\s+need|doesn't\s+need|no\s+need\s+for|no\s+need\s+of|no\s+need|not\s+needed|not\s+required|do\s+not\s+want|don't\s+want|dont\s+want|does\s+not\s+want|doesn't\s+want|do\s+not\s+include|don't\s+include|dont\s+include|do\s+not\s+add|don't\s+add|dont\s+add|except\s+for|excluding|exclude|except|without|skip|avoid|never|do\s+not|don't|dont|doesn't|does\s+not|not|no|bina|mat|nahi\s+chahiye|nahi\s+chahie|zaroorat\s+nahi)\b/gi;

const POST_NEGATION_REGEX =
  /^\s*(?:(?:ki|ka|ke)\s+)?(nahi\s+chahiye|nahi\s+chahie|zaroorat\s+nahi|nahi\s+lagana|nahi\s+rakhna|nahi\s+dalna|mat\s+lagana|mat\s+banana|mat\s+rakhna|mat\s+dalna|mat\s+add|not\s+needed|not\s+required|is\s+not\s+needed|are\s+not\s+needed)\b/i;

const POST_LIST_NEGATION_REGEX =
  /^\s*(?:aur|or|and|,)\s+[A-Za-z0-9\s'-]{1,24}?\s+(nahi\s+chahiye|nahi\s+chahie|zaroorat\s+nahi)\b/i;

/**
 * Checks whether a candidate Confirmed match at [matchStart, matchEnd] is negated
 * or excluded in the same clause (English & Romanized Hinglish), while preserving
 * numeric limit phrases ("no more than 2 revisions", "at most 5 pages", "up to 3").
 */
export function detectNegationContext(
  originalText: string,
  matchStart: number,
  matchEnd: number
): NegationContext | null {
  const windowStart = Math.max(0, matchStart - 45);
  const rawBefore = originalText.slice(windowStart, matchStart);

  // Stop at the last sentence boundary before the match
  let localClauseStart = 0;
  for (let i = rawBefore.length - 1; i >= 0; i--) {
    if ('.!?\n;'.includes(rawBefore[i])) {
      localClauseStart = i + 1;
      break;
    }
  }

  let clauseBefore = rawBefore.slice(localClauseStart);
  let clauseAbsStart = windowStart + localClauseStart;

  // Limit exception: "no more than N ...", "not more than N ...", "at most N ...", "up to N ..."
  if (LIMIT_PREFIX_REGEX.test(clauseBefore)) {
    return null;
  }

  // Do not let negation bleed across explicit positive transitions (", with a gallery", ", just ...", "nahi chahiye, ...")
  POSITIVE_RESET_REGEX.lastIndex = 0;
  let resetMatch: RegExpExecArray | null;
  let lastResetEnd = -1;
  while ((resetMatch = POSITIVE_RESET_REGEX.exec(clauseBefore)) !== null) {
    lastResetEnd = resetMatch.index + resetMatch[0].length;
  }
  if (lastResetEnd > 0) {
    clauseBefore = clauseBefore.slice(lastResetEnd);
    clauseAbsStart += lastResetEnd;
  }

  // Mask earlier limit phrases ("no more than", "not more than") with spaces of identical length
  const maskedBefore = clauseBefore.replace(LIMIT_MASK_REGEX, (m) => ' '.repeat(m.length));

  PRE_NEGATION_REGEX.lastIndex = 0;
  let negMatch: RegExpExecArray | null;
  let lastNeg: RegExpExecArray | null = null;
  while ((negMatch = PRE_NEGATION_REGEX.exec(maskedBefore)) !== null) {
    lastNeg = negMatch;
  }

  if (lastNeg) {
    const cue = clauseBefore.slice(lastNeg.index, lastNeg.index + lastNeg[0].length).trim();
    return {
      cue,
      extendedStart: clauseAbsStart + lastNeg.index,
      extendedEnd: matchEnd,
    };
  }

  // Check immediate post-context in the same clause for Hinglish/English post-negations
  // (e.g. "blog nahi chahiye", "payments not needed")
  const rawAfter = originalText.slice(matchEnd, Math.min(originalText.length, matchEnd + 35));
  const afterBoundary = rawAfter.search(/[.,!?\n;]|\b(?:but|par|lekin|however|with)\b/i);
  const clauseAfter = afterBoundary >= 0 ? rawAfter.slice(0, afterBoundary) : rawAfter;

  const directPost = POST_NEGATION_REGEX.exec(clauseAfter);
  if (directPost) {
    return {
      cue: directPost[1].trim(),
      extendedStart: matchStart,
      extendedEnd: matchEnd + directPost[0].length,
    };
  }

  const listPost = POST_LIST_NEGATION_REGEX.exec(clauseAfter);
  if (listPost) {
    return {
      cue: listPost[1].trim(),
      extendedStart: matchStart,
      extendedEnd: matchEnd,
    };
  }

  return null;
}

function formatExcludedItemPhrase(item: string): string {
  const cleaned = item.trim();
  const lower = cleaned.toLowerCase();
  const isPlural =
    lower.endsWith('s') &&
    !lower.endsWith('ss') &&
    !['cms', 'css', 'ios', 'saas', 'wordpress'].includes(lower);
  if (isPlural || /^(a|an|the)\s+/i.test(cleaned)) {
    return cleaned;
  }
  const article = /^[aeiou]/i.test(cleaned) ? 'an' : 'a';
  return `${article} ${cleaned}`;
}

function overlapsRange(
  occupied: Array<[number, number]>,
  start: number,
  end: number
): boolean {
  return occupied.some(([s, e]) => start < e && end > s);
}

/**
 * Detects unsupported scripts (Devanagari, Arabic, CJK, Cyrillic, Tamil, Bengali, etc.).
 */
export function detectUnsupportedScript(text: string): {
  unsupported: boolean;
  scriptName: string | null;
} {
  const scripts: Array<{ name: string; regex: RegExp }> = [
    { name: 'Devanagari (Hindi/Marathi)', regex: /[\u0900-\u097F]/g },
    { name: 'Arabic / Urdu', regex: /[\u0600-\u06FF]/g },
    { name: 'Bengali', regex: /[\u0980-\u09FF]/g },
    { name: 'Tamil', regex: /[\u0B80-\u0BFF]/g },
    { name: 'Telugu', regex: /[\u0C00-\u0C7F]/g },
    { name: 'Gujarati', regex: /[\u0A80-\u0AFF]/g },
    { name: 'CJK (Chinese/Japanese/Korean)', regex: /[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g },
    { name: 'Cyrillic', regex: /[\u0400-\u04FF]/g },
  ];

  const latinLetters = (text.match(/[A-Za-z]/g) || []).length;

  for (const script of scripts) {
    const count = (text.match(script.regex) || []).length;
    if (count >= 3 && count >= latinLetters * 0.25) {
      return { unsupported: true, scriptName: script.name };
    }
  }

  return { unsupported: false, scriptName: null };
}

function collectPatternMatches(
  text: string,
  pattern: RegExp,
  mapper: (match: RegExpExecArray) => Omit<RawMatch, 'quote' | 'startIndex' | 'endIndex'> | null
): RawMatch[] {
  const results: RawMatch[] = [];
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    const meta = mapper(match);
    if (!meta) continue;
    const raw = match[0];
    const leadWs = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const startIndex = match.index + leadWs;
    const endIndex = startIndex + trimmed.length;
    results.push({
      ...meta,
      quote: text.slice(startIndex, endIndex),
      startIndex,
      endIndex,
    });
  }

  return results;
}

interface MissingSpec {
  category: FindingCategory;
  label: string;
  detail: string;
  idSuffix: string;
}

const MISSING_CHECKLISTS: Record<ProjectType, MissingSpec[]> = {
  website: [
    {
      idSuffix: 'purpose',
      category: 'purpose',
      label: 'Site purpose & business type',
      detail: 'Site purpose, target audience, and business context are not stated.',
    },
    {
      idSuffix: 'pages',
      category: 'scope_pages',
      label: 'Page count & essential page names',
      detail: 'Exact number of pages and page names are not specified.',
    },
    {
      idSuffix: 'features',
      category: 'features',
      label: 'Core visitor actions & features',
      detail: 'Interactive features (forms, booking, payments, search, CMS) are not specified.',
    },
    {
      idSuffix: 'content-owner',
      category: 'content_owner',
      label: 'Content & asset ownership',
      detail: 'Who provides text copy, photos, logo, and brand assets (and by when) is not stated.',
    },
    {
      idSuffix: 'deadline',
      category: 'deadline',
      label: 'Launch date / timeline',
      detail: 'No concrete target launch date or milestone schedule is provided.',
    },
    {
      idSuffix: 'budget',
      category: 'budget',
      label: 'Budget range',
      detail: 'No numeric budget or price ceiling is specified.',
    },
    {
      idSuffix: 'revisions',
      category: 'revisions',
      label: 'Number of revision rounds',
      detail: 'Included feedback/revision rounds and approval turnaround are not defined.',
    },
    {
      idSuffix: 'hosting',
      category: 'hosting_constraints',
      label: 'Hosting, domain & platform',
      detail: 'Hosting provider, domain ownership, and preferred tech stack or CMS are not mentioned.',
    },
    {
      idSuffix: 'dod',
      category: 'definition_of_done',
      label: 'Definition of done',
      detail: 'Launch criteria, browser/mobile checks, and final handover sign-off are not defined.',
    },
  ],
  mobile_app: [
    {
      idSuffix: 'purpose',
      category: 'purpose',
      label: 'App purpose & target users',
      detail: 'Primary problem solved and target user roles are not stated.',
    },
    {
      idSuffix: 'pages',
      category: 'scope_pages',
      label: 'Core screens & user flows',
      detail: 'Screen list and core end-to-end user journeys are not specified.',
    },
    {
      idSuffix: 'features',
      category: 'features',
      label: 'Core app features & integrations',
      detail: 'Authentication, notifications, offline support, payments, or API needs are not specified.',
    },
    {
      idSuffix: 'hosting',
      category: 'hosting_constraints',
      label: 'Platforms & store accounts',
      detail: 'Target OS (iOS, Android, or both), backend stack, and App Store / Play Store accounts are not stated.',
    },
    {
      idSuffix: 'content-owner',
      category: 'content_owner',
      label: 'Design assets & copy ownership',
      detail: 'Who supplies branding, app copy, legal privacy links, and store listing assets is not stated.',
    },
    {
      idSuffix: 'deadline',
      category: 'deadline',
      label: 'Target release date',
      detail: 'No concrete beta or store launch date is provided.',
    },
    {
      idSuffix: 'budget',
      category: 'budget',
      label: 'Budget range',
      detail: 'No numeric budget band is stated.',
    },
    {
      idSuffix: 'revisions',
      category: 'revisions',
      label: 'Revision & QA rounds',
      detail: 'Included design/build iteration rounds and testing scope are not defined.',
    },
    {
      idSuffix: 'dod',
      category: 'definition_of_done',
      label: 'Definition of done',
      detail: 'Store submission responsibility, source handover, and post-launch support are not defined.',
    },
  ],
  design_branding: [
    {
      idSuffix: 'purpose',
      category: 'purpose',
      label: 'Brand audience & positioning',
      detail: 'Target audience, brand values, and usage context are not specified.',
    },
    {
      idSuffix: 'pages',
      category: 'scope_pages',
      label: 'Exact deliverable list & formats',
      detail: 'List of assets (logo variants, color/type guide, social kits, Figma screens) is not specified.',
    },
    {
      idSuffix: 'content-owner',
      category: 'content_owner',
      label: 'Brand inputs & reference assets',
      detail: 'Existing brand materials, copy, or photography supplied by the client are not stated.',
    },
    {
      idSuffix: 'deadline',
      category: 'deadline',
      label: 'Delivery deadline',
      detail: 'No concrete review or final delivery date is stated.',
    },
    {
      idSuffix: 'budget',
      category: 'budget',
      label: 'Budget range',
      detail: 'No numeric budget is mentioned.',
    },
    {
      idSuffix: 'revisions',
      category: 'revisions',
      label: 'Concept & revision rounds',
      detail: 'Number of initial concepts and included revision rounds are not defined.',
    },
    {
      idSuffix: 'hosting',
      category: 'hosting_constraints',
      label: 'File formats & usage rights',
      detail: 'Required export formats (SVG, PDF, Figma, print specs) and licensing are not stated.',
    },
    {
      idSuffix: 'dod',
      category: 'definition_of_done',
      label: 'Definition of done',
      detail: 'Final approval process and handover package are not defined.',
    },
  ],
  content_copy: [
    {
      idSuffix: 'purpose',
      category: 'purpose',
      label: 'Target audience & goal',
      detail: 'Intended readers, tone of voice, and desired reader action are not stated.',
    },
    {
      idSuffix: 'pages',
      category: 'scope_pages',
      label: 'Word count / piece count',
      detail: 'Number of pages, articles, emails, or approximate word count is not specified.',
    },
    {
      idSuffix: 'features',
      category: 'features',
      label: 'SEO / research / formatting needs',
      detail: 'Keyword research, interviews, citations, or CMS formatting requirements are not specified.',
    },
    {
      idSuffix: 'content-owner',
      category: 'content_owner',
      label: 'Subject-matter inputs & reviewer',
      detail: 'Who provides product facts, background docs, and final sign-off is not stated.',
    },
    {
      idSuffix: 'deadline',
      category: 'deadline',
      label: 'Draft & final deadlines',
      detail: 'No concrete first-draft or publishing deadline is provided.',
    },
    {
      idSuffix: 'budget',
      category: 'budget',
      label: 'Budget range',
      detail: 'No rate or total budget is stated.',
    },
    {
      idSuffix: 'revisions',
      category: 'revisions',
      label: 'Editing rounds',
      detail: 'Number of included edit rounds is not defined.',
    },
    {
      idSuffix: 'dod',
      category: 'definition_of_done',
      label: 'Definition of done',
      detail: 'Delivery format (Google Doc, Markdown, CMS upload) and sign-off criteria are not defined.',
    },
  ],
  general: [
    {
      idSuffix: 'purpose',
      category: 'purpose',
      label: 'Project goal & context',
      detail: 'Core business objective and target audience are not stated.',
    },
    {
      idSuffix: 'pages',
      category: 'scope_pages',
      label: 'Exact scope & deliverables',
      detail: 'Concrete list of items to deliver (and what is out of scope) is not specified.',
    },
    {
      idSuffix: 'features',
      category: 'features',
      label: 'Key requirements / functionality',
      detail: 'Must-have capabilities or specifications are not listed.',
    },
    {
      idSuffix: 'content-owner',
      category: 'content_owner',
      label: 'Client inputs & ownership',
      detail: 'Materials, access, or information the client must supply (and by when) are not stated.',
    },
    {
      idSuffix: 'deadline',
      category: 'deadline',
      label: 'Target deadline',
      detail: 'No concrete target completion date is provided.',
    },
    {
      idSuffix: 'budget',
      category: 'budget',
      label: 'Budget range',
      detail: 'No numeric budget or pricing cap is specified.',
    },
    {
      idSuffix: 'revisions',
      category: 'revisions',
      label: 'Revision rounds',
      detail: 'Included feedback cycles are not defined.',
    },
    {
      idSuffix: 'hosting',
      category: 'hosting_constraints',
      label: 'Tools, platform & constraints',
      detail: 'Required platforms, handoff formats, or technical constraints are not mentioned.',
    },
    {
      idSuffix: 'dod',
      category: 'definition_of_done',
      label: 'Definition of done',
      detail: 'Acceptance criteria and final sign-off conditions are not defined.',
    },
  ],
};

/**
 * Builds 5–8 prioritized plain-language client questions ranked by impact on scope, cost, and timeline.
 * Example options appear strictly in `exampleOptions` (Client Questions panel ONLY, never in the brief).
 */
export function generateClientQuestions(
  findings: Finding[],
  projectType: ProjectType
): ClientQuestion[] {
  const active = findings.filter((f) => !f.dismissed);
  const hasConfirmed = (cat: FindingCategory) =>
    active.some((f) => f.status === 'confirmed' && f.category === cat);
  const hasUnclearStyle = active.some(
    (f) => f.status === 'unclear' && f.category === 'tone_style'
  );
  const hasUnclearTimeline = active.some(
    (f) => f.status === 'unclear' && f.category === 'deadline'
  );
  const hasUnclearScope = active.some(
    (f) => f.status === 'unclear' && (f.category === 'scope_pages' || f.category === 'features')
  );

  const questions: Omit<ClientQuestion, 'priority'>[] = [];

  // #1: Highest impact — Launch date + essential pages / core scope
  if (projectType === 'website') {
    if (!hasConfirmed('deadline') && !hasConfirmed('scope_pages')) {
      questions.push({
        id: 'q-launch-pages',
        text: 'What launch date do you need, and which pages are essential?',
        exampleOptions: 'Examples to clarify: Home, About, Services, Pricing, Contact (or a single landing page).',
        category: 'deadline',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    } else if (!hasConfirmed('deadline') || hasUnclearTimeline) {
      questions.push({
        id: 'q-launch-date',
        text: 'What exact target launch date or week are you aiming for?',
        exampleOptions: 'Examples: fixed event date, 3–4 weeks from kickoff, or flexible.',
        category: 'deadline',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    } else if (!hasConfirmed('scope_pages')) {
      questions.push({
        id: 'q-pages',
        text: 'Which exact pages do you need included in version 1?',
        exampleOptions: 'Examples: Home, About, Services, Portfolio/Gallery, Pricing, Contact.',
        category: 'scope_pages',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    }
  } else {
    if (!hasConfirmed('deadline') && !hasConfirmed('scope_pages')) {
      questions.push({
        id: 'q-timeline-scope',
        text: 'What target delivery date do you need, and what exact deliverables are essential for version 1?',
        exampleOptions:
          projectType === 'mobile_app'
            ? 'Examples: core screens (Login, Home, Booking, Profile) and iOS/Android target.'
            : projectType === 'design_branding'
              ? 'Examples: primary logo, color & typography guide, business card, social templates.'
              : 'Examples: exact deliverable list, page/word count, and launch milestone.',
        category: 'deadline',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    } else if (!hasConfirmed('deadline')) {
      questions.push({
        id: 'q-timeline-only',
        text: 'What exact delivery date or target week are you working toward?',
        category: 'deadline',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    } else if (!hasConfirmed('scope_pages')) {
      questions.push({
        id: 'q-scope-only',
        text: 'Can you list the exact deliverables or screens that must be included in version 1?',
        category: 'scope_pages',
        impact: 'Scope & Timeline',
        enabled: true,
      });
    }
  }

  // #2: Core visitor actions / features (or clarifying optional/hedged features)
  if (!hasConfirmed('features') || hasUnclearScope) {
    questions.push({
      id: 'q-features',
      text:
        projectType === 'website'
          ? 'What key actions should visitors be able to take on the site?'
          : projectType === 'mobile_app'
            ? 'Which core user actions and integrations are must-haves vs. nice-to-haves for launch?'
            : 'What are the must-have requirements or features for this first release?',
      exampleOptions:
        projectType === 'website'
          ? 'Examples: contact/inquiry form, appointment booking, WhatsApp button, photo gallery, blog, or online payments.'
          : projectType === 'mobile_app'
            ? 'Examples: sign-in, push notifications, payments, chat, admin panel.'
            : undefined,
      category: 'features',
      impact: 'Scope & Features',
      enabled: true,
    });
  }

  // Confirm any excluded / negated items explicitly as out of scope
  const excludedFindings = active.filter(
    (f) => f.status === 'unclear' && (f.isExclusion || f.flagReason?.includes('EXCLUDE'))
  );
  if (excludedFindings.length > 0) {
    const seenExcluded = new Set<string>();
    const excludedItems: string[] = [];
    for (const f of excludedFindings) {
      const item = f.detail.trim();
      const key = item.toLowerCase();
      if (item && !seenExcluded.has(key)) {
        seenExcluded.add(key);
        excludedItems.push(item);
      }
    }
    if (excludedItems.length > 0) {
      const formattedItems = excludedItems.map(formatExcludedItemPhrase);
      const joinedItems =
        formattedItems.length === 1
          ? formattedItems[0]
          : formattedItems.length === 2
            ? `${formattedItems[0]} or ${formattedItems[1]}`
            : `${formattedItems.slice(0, -1).join(', ')}, or ${formattedItems[formattedItems.length - 1]}`;
      const pronoun =
        excludedItems.length > 1 ||
        (excludedItems[0].toLowerCase().endsWith('s') &&
          !['cms', 'css', 'ios', 'saas', 'wordpress'].includes(excludedItems[0].toLowerCase()))
          ? 'them'
          : 'it';
      questions.push({
        id: 'q-confirm-exclusions',
        text: `You mentioned you don't need ${joinedItems}. Should we treat ${pronoun} as out of scope?`,
        category: 'features',
        impact: 'Scope & Features',
        enabled: true,
      });
    }
  }

  // #3: Content & asset ownership
  if (!hasConfirmed('content_owner')) {
    questions.push({
      id: 'q-content-owner',
      text: 'Who will provide the text copy, photos, and brand assets — and when will they be ready?',
      exampleOptions: 'Examples: client provides all copy & photos before design starts, or copywriting is added as a separate line item.',
      category: 'content_owner',
      impact: 'Content & Dependencies',
      enabled: true,
    });
  }

  // #4: Visual direction / design references (high priority when "modern", "clean", etc. flagged)
  if (hasUnclearStyle || !hasConfirmed('purpose')) {
    questions.push({
      id: 'q-style-refs',
      text: hasUnclearStyle
        ? 'Could you share 2–3 reference sites or examples whose look and feel match what you have in mind?'
        : 'Who is your primary audience, and can you share 2–3 examples of work you like?',
      exampleOptions: 'Sharing links (and 1 sentence on what you like about each) aligns style faster than adjectives.',
      category: 'tone_style',
      impact: 'Visual Direction',
      enabled: true,
    });
  }

  // #5: Budget range
  if (!hasConfirmed('budget')) {
    questions.push({
      id: 'q-budget',
      text: 'What budget range have you set aside for this project so I can tailor the right scope?',
      exampleOptions: 'Even a rough band helps prioritize must-haves vs. phase-2 extras.',
      category: 'budget',
      impact: 'Budget',
      enabled: true,
    });
  }

  // #6: Revisions & Definition of Done
  if (!hasConfirmed('revisions') || !hasConfirmed('definition_of_done')) {
    questions.push({
      id: 'q-revisions-dod',
      text: 'How many rounds of revisions do you expect, and what does "ready to launch / done" look like for sign-off?',
      exampleOptions: 'Typical setup to discuss: 2 rounds of consolidated feedback, mobile + desktop check, and final handover.',
      category: 'revisions',
      impact: 'Sign-off & Revisions',
      enabled: true,
    });
  }

  // #7: Hosting / technical constraints
  if (!hasConfirmed('hosting_constraints') && questions.length < 7) {
    questions.push({
      id: 'q-hosting',
      text:
        projectType === 'website'
          ? 'Do you already have a domain name and hosting/platform preference (or need help setting them up)?'
          : projectType === 'mobile_app'
            ? 'Do you need iOS, Android, or both, and do you already have developer store accounts?'
            : 'Are there any required tools, file formats, or platform constraints I should plan around?',
      exampleOptions:
        projectType === 'website'
          ? 'Examples: existing domain, WordPress/Webflow/custom static site, client-owned hosting.'
          : undefined,
      category: 'hosting_constraints',
      impact: 'Technical & Hosting',
      enabled: true,
    });
  }

  // #8: Purpose / business context if still missing and we have room (< 8)
  if (!hasConfirmed('purpose') && hasUnclearStyle && questions.length < 7) {
    questions.push({
      id: 'q-purpose',
      text: 'What is the main business goal of this project, and who is the primary audience?',
      category: 'purpose',
      impact: 'Scope & Features',
      enabled: true,
    });
  }

  // Ensure at least 5 useful confirmation questions even on rich briefs
  if (questions.length < 5) {
    const fallbackPool: Omit<ClientQuestion, 'priority'>[] = [
      {
        id: 'q-fallback-approver',
        text: 'Who is the single decision-maker giving final feedback and approval at each milestone?',
        category: 'definition_of_done',
        impact: 'Sign-off & Revisions',
        enabled: true,
      },
      {
        id: 'q-fallback-content-timing',
        text: 'By what date will all client-supplied photos, text, and logins be shared so the timeline stays on track?',
        category: 'content_owner',
        impact: 'Content & Dependencies',
        enabled: true,
      },
      {
        id: 'q-fallback-out-of-scope',
        text: 'Are there any optional items we should explicitly mark as Phase 2 so version 1 launches on schedule?',
        category: 'features',
        impact: 'Scope & Features',
        enabled: true,
      },
      {
        id: 'q-fallback-revisions',
        text: 'Can we confirm how many revision rounds are included and what counts as final launch sign-off?',
        exampleOptions: 'Common options to discuss: 2 structured feedback rounds before launch.',
        category: 'revisions',
        impact: 'Sign-off & Revisions',
        enabled: true,
      },
      {
        id: 'q-fallback-hosting',
        text: 'Who will own the domain, hosting, and ongoing maintenance once the project goes live?',
        category: 'hosting_constraints',
        impact: 'Technical & Hosting',
        enabled: true,
      },
    ];
    for (const fb of fallbackPool) {
      if (questions.length >= 5) break;
      if (!questions.some((q) => q.id === fb.id)) {
        questions.push(fb);
      }
    }
  }

  return questions.slice(0, 8).map((q, idx) => ({
    ...q,
    priority: idx + 1,
  }));
}

/**
 * Main deterministic browser-side analysis engine.
 * Preserves exact character offsets, runs the Honesty Verification Gate,
 * builds Confirmed-only draft brief + checklist, and ranks client questions.
 */
export function analyzeRequest(
  originalText: string,
  projectType: ProjectType,
  lexicon: LexiconTerm[] = DEFAULT_LEXICON
): AnalysisResult {
  const occupied: Array<[number, number]> = [];
  const rawFindings: Finding[] = [];
  let seq = 1;

  const pushMatch = (m: RawMatch): boolean => {
    let finalMatch = m;

    // Negation / exclusion guard: never confirm an item the client appears to exclude
    if (m.status === 'confirmed') {
      const neg = detectNegationContext(originalText, m.startIndex, m.endIndex);
      if (neg) {
        const canExtend =
          (neg.extendedStart < m.startIndex || neg.extendedEnd > m.endIndex) &&
          !overlapsRange(occupied, neg.extendedStart, neg.extendedEnd);
        const startIndex = canExtend ? neg.extendedStart : m.startIndex;
        const endIndex = canExtend ? neg.extendedEnd : m.endIndex;
        finalMatch = {
          ...m,
          status: 'unclear',
          isExclusion: true,
          label: `Excluded / out of scope: "${m.detail}"`,
          quote: originalText.slice(startIndex, endIndex),
          startIndex,
          endIndex,
          flagReason: `The client appears to EXCLUDE this ('${neg.cue}'). Confirm it is out of scope.`,
        };
      }
    }

    if (overlapsRange(occupied, finalMatch.startIndex, finalMatch.endIndex)) {
      return false;
    }
    occupied.push([finalMatch.startIndex, finalMatch.endIndex]);
    rawFindings.push({
      id: `f-${seq++}`,
      status: finalMatch.status,
      category: finalMatch.category,
      label: finalMatch.label,
      detail: finalMatch.detail,
      quote: finalMatch.quote,
      startIndex: finalMatch.startIndex,
      endIndex: finalMatch.endIndex,
      flagReason: finalMatch.flagReason,
      isExclusion: finalMatch.isExclusion,
      isManual: false,
      dismissed: false,
    });
    return true;
  };

  // 1. Responsibility phrases (Content & Asset Ownership) — capture full clause match first
  const responsibilityMatches = collectPatternMatches(
    originalText,
    /\b(?:we|i|client|our\s+(?:clinic\s+)?team|my\s+team|our\s+staff|clinic\s+manager|our\s+manager|freelancer|designer|writer)\s+(?:will|can|'ll)\s+(?:provide|share|send|supply|give|write|create|handle|deliver)\s+[^.,;\n!?]{2,95}|\byou\s+(?:need to|will|should)\s+(?:provide|write|create|handle|supply)\s+[^.,;\n!?]{2,80}|\b(?:i|we)\s+already\s+have\s+[^.,;\n!?]{2,60}/gi,
    (match) => ({
      status: 'confirmed',
      category: 'content_owner',
      label: 'Content / asset responsibility',
      detail: match[0].trim(),
    })
  );
  responsibilityMatches.forEach(pushMatch);

  // 2. Hedging / Modal clauses -> UNCLEAR (capture before concrete features so "Maybe add a blog later" is flagged Unclear, not Confirmed!)
  const modalMatches = collectPatternMatches(
    originalText,
    /\b(?:maybe|might|possibly|probably|shayad)\s+[^.,;\n!?]{2,70}|\bif\s+possible\b[^.,;\n!?]{0,45}|\bnice\s+to\s+have\b[^.,;\n!?]{0,55}|\bcould\s+also\s+[^.,;\n!?]{2,55}/gi,
    (match) => ({
      status: 'unclear',
      category: 'features',
      label: 'Tentative / optional scope',
      detail: match[0].trim(),
      flagReason:
        'Hedging language ("maybe", "might", "if possible") leaves scope ambiguous — confirm whether this is in Version 1 or Phase 2.',
    })
  );
  modalMatches.forEach(pushMatch);

  // 3. Explicit page lists (e.g., "5 pages: Home, Services, Doctors, Pricing, and Contact" or "Pages: Home, About, Contact")
  const pageListMatches = collectPatternMatches(
    originalText,
    /\b(?:\d+\s+)?(?:pages?|screens?)\s*[:–-]\s*(?:[A-Za-z0-9/&'-]+(?:\s+[A-Za-z0-9/&'-]+){0,2})(?:,\s*(?:and\s+)?(?!with\b|including\b|featuring\b)[A-Za-z0-9/&'-]+(?:\s+(?!with\b|including\b|featuring\b)[A-Za-z0-9/&'-]+){0,2})+/gi,
    (match) => ({
      status: 'confirmed',
      category: 'scope_pages',
      label: 'Named pages',
      detail: match[0].trim(),
    })
  );
  pageListMatches.forEach(pushMatch);

  // 4. Concrete quantities (pages, screens, posts, concepts, slides)
  const quantityMatches = collectPatternMatches(
    originalText,
    /\b\d+\s*(?:-|\s)?\s*(?:pages?|screens?|sections?|articles?|blog\s+posts?|emails?|slides?|concepts?|variants?|products?)\b/gi,
    (match) => ({
      status: 'confirmed',
      category: 'scope_pages',
      label: 'Stated quantity / scope',
      detail: match[0].trim(),
    })
  );
  quantityMatches.forEach(pushMatch);

  // 5. Explicit revision counts
  const revisionMatches = collectPatternMatches(
    originalText,
    /\b(?:up\s+to\s+)?\d+\s+(?:rounds?\s+of\s+)?(?:revisions?|edits?|iterations?|feedback\s+rounds?)\b/gi,
    (match) => ({
      status: 'confirmed',
      category: 'revisions',
      label: 'Revision rounds',
      detail: match[0].trim(),
    })
  );
  revisionMatches.forEach(pushMatch);

  // 6. Concrete budgets (₹, Rs, INR, $, €, £, k, lakh/lakhs, "budget 30000", "50k")
  const budgetMatches = collectPatternMatches(
    originalText,
    /(?:₹|rs\.?\s*|inr\s*|\$|€|£|usd\s*)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|lac|m))?(?:\s*[-–to]+\s*(?:₹|rs\.?\s*|inr\s*|\$|€|£|usd\s*)?\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|lac|m))?)?|\b\d+(?:\.\d+)?\s*(?:lakh|lakhs|lac)\b|\b\d+\s*k(?:\s*[-–to]+\s*\d+\s*k)?\b|\b\d[\d,]+\s*(?:rupees?|dollars?|inr|usd)\b|\bbudget(?:\s+(?:is|of|around|approx\.?))?\s*[:–-]?\s*\d[\d,]{2,}\b/gi,
    (match) => ({
      status: 'confirmed',
      category: 'budget',
      label: 'Stated budget',
      detail: match[0].trim(),
    })
  );
  budgetMatches.forEach(pushMatch);

  // 7. Concrete dates & durations (supports ordinals like "25th May 2026", "28 May 2026", "May 25th, 2026", "3 weeks", etc.)
  const dateMatches = collectPatternMatches(
    originalText,
    /\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:,?\s+\d{4})?|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\b(?:in|within|about|around)?\s*\d+(?:\s*[-–to]+\s*\d+)?\s+(?:days?|weeks?|months?)(?:\s+from\s+kickoff)?\b|\b(?:by|before)\s+(?:next\s+)?(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b|\bQ[1-4]\s+\d{4}\b)/gi,
    (match) => ({
      status: 'confirmed',
      category: 'deadline',
      label: 'Target date / duration',
      detail: match[0].trim(),
    })
  );
  dateMatches.forEach(pushMatch);

  // 8. Deliverable nouns (exact quoted category/deliverable)
  const deliverablePattern =
    projectType === 'mobile_app'
      ? /\b(?:marketing\s+website|informational\s+website|business\s+website|e-?commerce\s+(?:website|store|site)|online\s+store|portfolio\s+(?:website|site)|landing\s+page|web\s+app(?:lication)?|website\s+redesign|website|mobile\s+app(?:lication)?|iOS\s+app|Android\s+app|app|(?<!\b(?:job|loan|visa|college|admission)\s)application(?!\s+(?:form|process|letter|fee|status|deadline|submission)\b)|brand\s+identity|logo\s+design|logo|pitch\s+deck|UI\/UX\s+design|UI\s+design|website\s+copy|landing\s+page\s+copy|blog\s+posts?|newsletter|brochure|storefront|dashboard|portfolio|redesign)\b/gi
      : projectType === 'general'
        ? /\b(?:marketing\s+website|informational\s+website|business\s+website|e-?commerce\s+(?:website|store|site)|online\s+store|portfolio\s+(?:website|site)|landing\s+page|web\s+app(?:lication)?|website\s+redesign|website|mobile\s+app(?:lication)?|iOS\s+app|Android\s+app|app|brand\s+identity|logo\s+design|logo|pitch\s+deck|UI\/UX\s+design|UI\s+design|website\s+copy|landing\s+page\s+copy|blog\s+posts?|newsletter|brochure|storefront|dashboard|portfolio|redesign)\b/gi
        : /\b(?:marketing\s+website|informational\s+website|business\s+website|e-?commerce\s+(?:website|store|site)|online\s+store|portfolio\s+(?:website|site)|landing\s+page|web\s+app(?:lication)?|website\s+redesign|website|mobile\s+app(?:lication)?|iOS\s+app|Android\s+app|brand\s+identity|logo\s+design|logo|pitch\s+deck|UI\/UX\s+design|UI\s+design|website\s+copy|landing\s+page\s+copy|blog\s+posts?|newsletter|brochure|storefront|dashboard|portfolio|redesign)\b/gi;

  const deliverableMatches = collectPatternMatches(
    originalText,
    deliverablePattern,
    (match) => ({
      status: 'confirmed',
      category: 'deliverable',
      label: 'Deliverable category',
      detail: match[0].trim(),
    })
  );
  deliverableMatches.forEach(pushMatch);

  // 9. Purpose / business domain context ("for our dental clinic", "for my bakery", etc.)
  const purposeMatches = collectPatternMatches(
    originalText,
    /\bfor\s+(?:our|my|a|an|the)\s+[A-Za-z0-9 &'-]{3,42}?(?=\s+(?:by|before|in|with|that|which|on|at|to|so)\b|[.,;\n!?]|$)/gi,
    (match) => {
      const val = match[0].trim();
      // Ignore generic non-specific phrases like "for a website"
      if (/\b(website|app|project|business)\b/i.test(val) && val.split(/\s+/).length <= 3) {
        return null;
      }
      return {
        status: 'confirmed',
        category: 'purpose',
        label: 'Stated context / business',
        detail: val,
      };
    }
  );
  purposeMatches.forEach(pushMatch);

  // 10. Concrete features
  const featureMatches = collectPatternMatches(
    originalText,
    /\b(?:appointment\s+(?:booking|request)\s+form|booking\s+(?:system|form)|contact(?:\s+us)?\s+form|lead(?:\s+capture)?\s+form|inquir(?:y|ies)\s+form|clickable\s+WhatsApp\s+button|WhatsApp\s+(?:click-to-chat\s+button|button|chat|integration)|payment\s+(?:gateway|checkout)|Razorpay|Stripe|UPI\s+payments?|online\s+payments?|payments?|shopping\s+cart|checkout|user\s+login|login\s+page|login|sign\s?up|authentication|photo\s+gallery|gallery|search\s+bar|blog(?:\s+section)?|newsletter\s+signup|(?:Google\s+|clinic\s+)?Maps?\s+embed|push\s+notifications?|admin\s+(?:panel|dashboard)|CMS|dark\s+mode|multi-?language|SEO|mobile[- ]responsive|social\s+media\s+links?|animations?)\b/gi,
    (match) => ({
      status: 'confirmed',
      category: 'features',
      label: 'Requested feature',
      detail: match[0].trim(),
    })
  );
  featureMatches.forEach(pushMatch);

  // 11. Hosting / Tech / Platform constraints
  const hostingMatches = collectPatternMatches(
    originalText,
    /\b(?:WordPress|Webflow|Shopify|Framer|static\s+React\s+hosting|React\s+Native|React|Next\.js|Flutter|Firebase|Vercel|Netlify|AWS|GoDaddy|Hostinger|iOS\s+and\s+Android|iOS\s*&\s*Android|custom\s+domain|existing\s+domain|own\s+(?:our\s+)?domain|own\s+hosting)\b/gi,
    (match) => ({
      status: 'confirmed',
      category: 'hosting_constraints',
      label: 'Platform / technical constraint',
      detail: match[0].trim(),
    })
  );
  hostingMatches.forEach(pushMatch);

  // 12. Vague-Term Lexicon (sorted longest phrase first so "simple sa" beats "simple")
  const enabledLexicon = [...lexicon]
    .filter((t) => t.enabled && t.term.trim().length > 0)
    .sort((a, b) => b.term.length - a.term.length);

  for (const termEntry of enabledLexicon) {
    const escaped = escapeRegExp(termEntry.term.trim());
    const re = new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'gi');
    const lexCategoryToFindingCategory = (cat: LexiconTerm['category']): FindingCategory => {
      if (cat === 'timeline') return 'deadline';
      if (cat === 'budget') return 'budget';
      if (cat === 'quantity') return 'scope_pages';
      if (cat === 'style' || cat === 'quality') return 'tone_style';
      // For Hinglish, infer category from term
      const lower = termEntry.term.toLowerCase();
      if (lower.includes('jaldi') || lower.includes('fatafat')) return 'deadline';
      if (lower.includes('budget') || lower.includes('sasta')) return 'budget';
      return 'tone_style';
    };

    const matches = collectPatternMatches(originalText, re, (match) => ({
      status: 'unclear',
      category: lexCategoryToFindingCategory(termEntry.category),
      label: `Vague term: "${match[0].trim()}"`,
      detail: match[0].trim(),
      flagReason: termEntry.reason,
    }));
    matches.forEach(pushMatch);
  }

  // Sort extracted findings in source reading order
  rawFindings.sort((a, b) => (a.startIndex ?? 0) - (b.startIndex ?? 0));

  // Run the non-negotiable Honesty Verification Gate on all extracted findings
  const { verifiedFindings, blockedCount } = applyVerificationGate(originalText, rawFindings);

  // Generate project-type Missing items for categories not yet Confirmed
  const confirmedCategories = new Set(
    verifiedFindings.filter((f) => f.status === 'confirmed').map((f) => f.category)
  );
  const missingChecklist = MISSING_CHECKLISTS[projectType] || MISSING_CHECKLISTS.general;
  const missingFindings: Finding[] = [];

  for (const spec of missingChecklist) {
    if (!confirmedCategories.has(spec.category)) {
      missingFindings.push({
        id: `m-${spec.idSuffix}`,
        status: 'missing',
        category: spec.category,
        label: spec.label,
        detail: spec.detail,
        isManual: false,
        dismissed: false,
      });
    }
  }

  const allFindings = [...verifiedFindings, ...missingFindings];

  // Low-match / unsupported-script honest warning
  const scriptCheck = detectUnsupportedScript(originalText);
  const confirmedOrUnclearCount = verifiedFindings.length;
  let lowMatchWarning: string | null = null;

  if (scriptCheck.unsupported) {
    lowMatchWarning = `Detected ${scriptCheck.scriptName} script. BriefReady currently matches English and Romanized Hinglish reliably — findings below may be incomplete. Review carefully and add confirmed facts manually.`;
  } else if (originalText.trim().length > 0 && confirmedOrUnclearCount === 0) {
    lowMatchWarning =
      'No reliable deliverables, dates, budgets, or vague terms were matched in this text. Rather than guessing, all brief fields remain "To be confirmed" — add confirmed items manually or review the message.';
  }

  const integrity = computeIntegrityStats(originalText, allFindings, blockedCount);
  const brief = buildDraftBriefFromFindings(allFindings);
  const checklist = buildChecklistFromBrief(brief);
  const questions = generateClientQuestions(allFindings, projectType);

  return {
    originalText,
    projectType,
    findings: allFindings,
    blockedCount,
    integrity,
    lowMatchWarning,
    unsupportedScriptDetected: scriptCheck.unsupported,
    questions,
    brief,
    checklist,
  };
}

/**
 * Splits originalText into non-overlapping verbatim plain-text segments
 * for linked highlighting on the Left Pane (zero innerHTML).
 */
export function buildHighlightedSegments(
  originalText: string,
  findings: Finding[]
): TextSegment[] {
  if (!originalText) return [];

  const highlightable = findings
    .filter(
      (f) =>
        !f.dismissed &&
        !f.isManual &&
        (f.status === 'confirmed' || f.status === 'unclear') &&
        typeof f.startIndex === 'number' &&
        typeof f.endIndex === 'number' &&
        f.startIndex >= 0 &&
        f.endIndex > f.startIndex &&
        f.endIndex <= originalText.length &&
        originalText.slice(f.startIndex, f.endIndex) === f.quote
    )
    .sort((a, b) => (a.startIndex! - b.startIndex!) || (b.endIndex! - a.endIndex!));

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const finding of highlightable) {
    const start = finding.startIndex!;
    const end = finding.endIndex!;
    if (start < cursor) {
      // Skip overlapping range to keep verbatim rendering clean
      continue;
    }
    if (start > cursor) {
      segments.push({
        text: originalText.slice(cursor, start),
        startIndex: cursor,
        endIndex: start,
      });
    }
    segments.push({
      text: originalText.slice(start, end),
      startIndex: start,
      endIndex: end,
      finding,
    });
    cursor = end;
  }

  if (cursor < originalText.length) {
    segments.push({
      text: originalText.slice(cursor),
      startIndex: cursor,
      endIndex: originalText.length,
    });
  }

  return segments;
}

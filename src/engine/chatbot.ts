import type { ClientFieldIssue } from './clientBrief';
import type { Finding } from './types';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export type AppScreenContext =
  | 'landing'
  | 'login'
  | 'client'
  | 'freelancer_choose'
  | 'freelancer_solo'
  | 'freelancer_startup';

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-workflow',
    question: 'What is the difference between Client login and Freelancer login?',
    answer:
      'Client login opens a guided 6-mandatory-field Requirements Box with an automatic Missing-info check so you can fix gaps and export a share-ready brief. Freelancer login lets you choose Solo freelancer (Standard brief) or Small startup (Team brief format), paste one raw client message, review verified Confirmed/Unclear/Missing findings, tick the deliverables checklist, and copy your brief plus ranked client questions.',
    keywords: ['client', 'freelancer', 'login', 'difference', 'workflow', 'path', 'role'],
  },
  {
    id: 'faq-honesty',
    question: 'How does BriefReady avoid inventing scope, timelines, or budgets?',
    answer:
      'Every Confirmed or Unclear quote extracted from a pasted message must pass a strict slice verification gate against the exact original text. Unclear wording (like "modern", "quickly", or "budget friendly") is kept completely out of the Draft Brief, and every unresolved field stays explicitly "To be confirmed" until you confirm it.',
    keywords: ['honest', 'invent', 'assume', 'quote', 'verified', 'confirmed', 'unclear', 'missing', 'to be confirmed'],
  },
  {
    id: 'faq-solo-startup',
    question: 'How do Solo freelancer and Small startup formats differ?',
    answer:
      'Solo freelancer uses the streamlined Standard brief (Deliverable, Pages/Scope, Features, Content Owner, Deadline, Budget, Revisions, Hosting, and Definition of Done). Small startup switches to the Team brief format, adding team coordination fields (Project Lead / Owner, Stakeholders & Approvers, QA & Handoff Owner, and Milestone Checkpoints) while keeping the exact same honesty rules.',
    keywords: ['solo', 'startup', 'team', 'format', 'standard', 'small startup'],
  },
  {
    id: 'faq-6-fields',
    question: 'What are the 6 mandatory fields in the Client Requirements box?',
    answer:
      'The 6 mandatory fields are: (1) Project Goal & Overview, (2) Pages / Core Deliverables, (3) Must-Have Features, (4) Content & Asset Ownership, (5) Target Launch Date / Timeline, and (6) Budget Range. Our Missing-info check flags any blank field or vague words like "ASAP", "quickly", or "budget friendly" so you can clarify them before sharing.',
    keywords: ['6', 'six', 'mandatory', 'fields', 'requirements', 'gap', 'missing-info', 'check'],
  },
  {
    id: 'faq-hinglish',
    question: 'Does BriefReady work with Hinglish WhatsApp messages or Hindi script?',
    answer:
      'Yes for Romanized Hinglish! The editable Vague-Term Lexicon detects phrases like "jaldi", "thoda", "simple sa", "budget friendly", and "sasta" alongside English vague terms. If you paste Devanagari (Hindi) or another non-Latin script, BriefReady shows an honest low-match notice instead of pretending everything is clear.',
    keywords: ['hinglish', 'hindi', 'whatsapp', 'lexicon', 'vague', 'devanagari', 'language'],
  },
  {
    id: 'faq-first-message',
    question: 'I am a first-time freelancer — what exact message should I paste into BriefReady?',
    answer:
      'Paste the client’s raw, unedited WhatsApp DM, email, Upwork/Fiverr inquiry, or call notes exactly as they sent it — even if it is just one short line like "Build a modern website quickly." Pick the closest Project Type (Website, Mobile App, Design, Content, or General) and click Get Draft Brief, or tap any sample chip to practice first.',
    keywords: [
      'first time',
      'first-time',
      'new freelancer',
      'beginner',
      'what to paste',
      'what message',
      'start',
      'whatsapp',
      'dm',
      'upwork',
      'fiverr',
      'sample',
    ],
  },
  {
    id: 'faq-to-be-confirmed',
    question: 'Why does my draft brief say “To be confirmed” on almost every field?',
    answer:
      'That is intentional — it protects you from accidentally promising pages, features, or timelines the client never agreed to. Open the Client Questions tab to copy the top 3–5 clarifying questions before quoting a price. Once the client replies, come back and click "+ Resolve" on any Missing item or edit the Draft Brief fields directly.',
    keywords: [
      'to be confirmed',
      'blank',
      'empty',
      'almost every',
      'quote price',
      'before quoting',
      'missing',
      'resolve',
    ],
  },
  {
    id: 'faq-polite-questions',
    question: 'Can I send the generated questions straight to my client without sounding pushy?',
    answer:
      'Yes. Every question is written in a calm, polite tone and ranked so the biggest scope and deadline blockers come first. Switch between "WhatsApp / Chat" (short, friendly bullets) and "Email" (structured, formal), untick any question you do not need, or tweak the wording inline before copying.',
    keywords: [
      'polite',
      'rude',
      'pushy',
      'tone',
      'whatsapp',
      'email',
      'send questions',
      'client questions',
      'ask client',
    ],
  },
  {
    id: 'faq-custom-lexicon',
    question: 'What if my client uses a vague word from my niche that was not flagged (or I want to ignore a flag)?',
    answer:
      'Open "Lexicon" from the top bar or Box 1 to add your own niche phrases (such as "wow factor", "viral", or "clean feel") or switch off any default term you already understand, then click "Apply & Re-run Analysis". On any individual card in Findings, you can also click "Dismiss" or "Move to Confirmed".',
    keywords: [
      'niche',
      'custom',
      'lexicon',
      'add word',
      'ignore',
      'dismiss',
      'false positive',
      'move to confirmed',
    ],
  },
  {
    id: 'faq-auto-send',
    question: 'Will BriefReady automatically message or email my client?',
    answer:
      'Never. BriefReady has zero external integrations and never contacts your client automatically. You review and edit everything privately in your browser, then copy or download (.md, .txt, or Print) only when you are ready to send it yourself.',
    keywords: [
      'automatically',
      'auto send',
      'contact client',
      'message client',
      'email client',
      'integration',
    ],
  },
  {
    id: 'faq-privacy',
    question: 'Does my text leave my browser, and is this a legal contract?',
    answer:
      'All analysis runs 100% locally in your browser with zero external APIs, servers, or databases — your text never leaves your device. Nothing is stored unless you turn on "Remember edits on this device". BriefReady produces a working draft for review and clarity, not a legal agreement.',
    keywords: ['privacy', 'server', 'api', 'data', 'local', 'contract', 'legal', 'storage', 'save', 'export', 'copy', 'download', 'print'],
  },
];

export const CHATBOT_QUICK_PROMPTS: string[] = [
  'How does Client vs Freelancer login work?',
  'What are the 6 mandatory client fields?',
  'Solo freelancer vs Small startup format?',
  'Why is a word flagged as Unclear?',
  'Is my data private and local?',
];

export const FREELANCER_QUICK_PROMPTS: string[] = [
  'What message should I paste first?',
  'Why does my brief say “To be confirmed”?',
  'How do I send questions politely to a client?',
  'Can I customize the Vague-Term Lexicon?',
  'Will BriefReady automatically message my client?',
];

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

export interface ChatbotFlagAlert {
  id: string;
  summary: string;
  guidance: string;
  quickPrompts: string[];
}

export function buildClientFlagAlert(issues: ClientFieldIssue[]): ChatbotFlagAlert | null {
  if (issues.length === 0) return null;

  const unclearIssues = issues.filter((i) => i.severity === 'unclear');
  const missingIssues = issues.filter((i) => i.severity === 'missing');
  const primary = unclearIssues[0] ?? missingIssues[0];

  const summary =
    issues.length === 1
      ? `"${primary.fieldLabel}" was flagged as ${primary.severity === 'unclear' ? 'Unclear' : 'Missing'}.`
      : unclearIssues.length > 0
        ? `${unclearIssues.length} field(s) flagged as Unclear (${unclearIssues.map((i) => i.fieldLabel).slice(0, 2).join(', ')})${missingIssues.length > 0 ? ` and ${missingIssues.length} Missing` : ''}.`
        : `${missingIssues.length} mandatory field(s) are still Missing.`;

  const lines: string[] = [
    `I spotted ${issues.length === 1 ? 'a flagged field' : `${issues.length} flagged fields`} in your brief. Here is how to fix ${issues.length === 1 ? 'it' : 'them'} cleanly:`,
  ];

  for (const item of issues.slice(0, 4)) {
    lines.push(`• ${item.fieldLabel} (${item.severity === 'unclear' ? 'Unclear' : 'Missing'}): ${item.message}`);
  }
  if (issues.length > 4) {
    lines.push(`• Plus ${issues.length - 4} more field(s) listed in the Missing-info check.`);
  }

  const quickPrompts = [
    `How do I write "${primary.fieldLabel}"?`,
    'What are the 6 mandatory client fields?',
    'Why is a word flagged as Unclear?',
  ];

  const signature = issues
    .map((i) => `${i.fieldKey}:${i.severity}:${i.flaggedTerms.join(',')}`)
    .join('|');

  return {
    id: `client-flag-${signature}`,
    summary,
    guidance: lines.join('\n'),
    quickPrompts,
  };
}

export function buildFreelancerFlagAlert(
  findings: Finding[],
  lowMatchWarning: string | null
): ChatbotFlagAlert | null {
  const active = findings.filter((f) => !f.dismissed);
  const unclear = active.filter((f) => f.status === 'unclear');
  const missing = active.filter((f) => f.status === 'missing');

  if (unclear.length === 0 && !lowMatchWarning) return null;

  const summary = lowMatchWarning
    ? 'Low-match / non-Latin script notice was flagged on your pasted message.'
    : `${unclear.length} vague phrase(s) flagged as Unclear${missing.length > 0 ? ` and ${missing.length} scope gap(s) Missing` : ''}.`;

  const lines: string[] = [];
  if (lowMatchWarning) {
    lines.push(`Notice: ${lowMatchWarning}`);
  }
  if (unclear.length > 0) {
    lines.push(
      `These vague phrases were kept out of the Draft Brief so nothing is assumed:`
    );
    for (const u of unclear.slice(0, 4)) {
      lines.push(
        `• "${u.quote ?? u.label}": ${u.flagReason ?? u.detail ?? 'Needs concrete client clarification.'}`
      );
    }
  }
  lines.push(
    'Next step: Open the Client Questions tab to copy ranked clarifying questions for WhatsApp or Email, or click "+ Resolve" on any Missing item once the client confirms.'
  );

  const signature = [
    lowMatchWarning ? 'lowmatch' : '',
    ...unclear.map((u) => u.quote ?? u.id),
  ]
    .filter(Boolean)
    .join('|');

  return {
    id: `freelancer-flag-${signature}`,
    summary,
    guidance: lines.join('\n'),
    quickPrompts: [
      'Why is a word flagged as Unclear?',
      'How do I resolve Missing items?',
      'How do I copy client questions?',
    ],
  };
}

/**
 * Deterministic browser-side Q&A matcher for the corner Chatbot helper.
 * Zero external API or LLM calls — answers questions accurately about BriefReady's
 * workflow, Client/Freelancer paths, Honesty rules, Lexicon, exports, and FAQs.
 */
export function answerBriefReadyQuestion(
  rawQuery: string,
  context: AppScreenContext = 'landing'
): string {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return 'Ask me anything about BriefReady — for example, how to fix a flagged field, the 6 mandatory fields, or how quotes are verified.';
  }

  // Specific field-writing help for the 6 mandatory client fields
  if (/\b(goal|overview|building|who is it for)\b/.test(q)) {
    return 'For "Project Goal & Overview", state BOTH what you are building and who it is for. Example: "A 5-page website for our 2-doctor dental clinic in Pune so local patients can view treatments and book visits." Avoid introductions like "My name is..." or vague words like "modern".';
  }
  if (/\b(pages|deliverables|screens|version 1)\b/.test(q) && /\b(write|fix|example|how|fill|what)\b/.test(q)) {
    return 'For "Pages / Core Deliverables", give a concrete count or exact names instead of "a few pages". Example: "5 pages: Home, Services, Doctors, Pricing, and Contact."';
  }
  if (/\b(feature|features|must-have|actions)\b/.test(q) && /\b(write|fix|example|how|fill|what)\b/.test(q)) {
    return 'For "Must-Have Features", list the concrete actions visitors or users should complete in Version 1. Example: "Appointment request form emailed to our clinic, clickable WhatsApp button, and Google Maps embed."';
  }
  if (/\b(content|asset|ownership|owner|photos|copy)\b/.test(q) && /\b(write|fix|example|how|fill|what)\b/.test(q)) {
    return 'For "Content & Asset Ownership", clarify WHO will provide text, photos, and logo (and when). Example: "Our clinic team will share doctor photos, service text, and logo before design starts" or "Freelancer will write copy and source stock photos."';
  }
  if (/\b(deadline|timeline|launch date|quickly|asap)\b/.test(q) && /\b(write|fix|example|how|fill|what)\b/.test(q)) {
    return 'For "Target Launch Date / Timeline", replace urgency words like "ASAP" or "quickly" with a real date or duration. Example: "Live by 25 May 2026 (about 3 weeks from kickoff)."';
  }
  if (/\b(budget|price|cost|budget friendly)\b/.test(q) && /\b(write|fix|example|how|fill|what)\b/.test(q)) {
    return 'For "Budget Range", write a realistic numeric band with currency instead of "budget friendly". Example: "₹50,000 – ₹70,000" or "$800 – $1,200".';
  }
  if (/\b(resolve|fix|flagged|flag)\b/.test(q)) {
    if (context === 'client') {
      return 'A field is flagged when it is blank, contains an introduction/filler (like "My name is..."), uses vague terms ("modern", "quickly", "budget friendly"), or misses concrete details (like a page list, feature, owner, date, or numeric budget). Replace it with specific details and the badge will turn Confirmed.';
    }
    return 'In the Freelancer workspace, Unclear items are vague client phrases kept out of the Draft Brief. You can send the ranked Client Questions tab to your client, click "+ Resolve" on Missing items once confirmed, or click Dismiss if a flagged phrase is not relevant.';
  }

  // Greeting
  if (/^(hi|hello|hey|namaste|yo|help)\b[!.? ]*$/i.test(q)) {
    const contextTip: Record<AppScreenContext, string> = {
      landing:
        'Click "Login" in the top bar to enter either the Client path (6 mandatory fields + gap check) or the Freelancer path (Solo or Small startup brief workspace).',
      login:
        'Pick Client login if you are preparing a project brief to share, or Freelancer login if you received a vague client message to clarify.',
      client:
        'Fill out the 6 mandatory fields with concrete details and click "Run Missing-Info Check" to catch gaps or vague terms before sharing your brief.',
      freelancer_choose:
        'Choose Solo freelancer for a standard 1-person brief, or Small startup for the Team brief format with lead/approver/QA fields.',
      freelancer_solo:
        'Paste one client request on the left, review verified Confirmed/Unclear/Missing items, tick your checklist, then copy your brief + ranked client questions.',
      freelancer_startup:
        'You are in Team brief format. Paste one client message on the left, verify quotes, fill team ownership fields in the Draft Brief tab, and export your package.',
    };
    return `Hi! I can answer questions about BriefReady's workflow and help you fix flagged fields. ${contextTip[context]}`;
  }

  // First-time freelancer targeted answers
  if (/\b(what message|paste first|first[- ]time|new freelancer|beginner)\b/.test(q)) {
    return FAQ_ITEMS.find((f) => f.id === 'faq-first-message')!.answer;
  }
  if (/to be confirmed/.test(q)) {
    return FAQ_ITEMS.find((f) => f.id === 'faq-to-be-confirmed')!.answer;
  }
  if (/\b(polite|politely|rude|pushy)\b/.test(q)) {
    return FAQ_ITEMS.find((f) => f.id === 'faq-polite-questions')!.answer;
  }
  if (/\b(lexicon|custom word|add word|niche|customize)\b/.test(q)) {
    return FAQ_ITEMS.find((f) => f.id === 'faq-custom-lexicon')!.answer;
  }
  if (/\b(automatically|auto[- ]?send|message my client|email my client)\b/.test(q)) {
    return FAQ_ITEMS.find((f) => f.id === 'faq-auto-send')!.answer;
  }

  // Export / Copy / Download / Print
  if (/\b(copy|export|download|markdown|md|txt|print|pdf|share|send)\b/.test(q)) {
    return 'Both workflows let you copy plain text to your clipboard (with WhatsApp/Chat or Email formatting for client questions), download as .md or .txt, or use Print for a clean paper/PDF layout. Nothing is ever sent automatically — you stay in control before sharing.';
  }

  // Find a freelancer survey
  if (/\b(find|match|directory|sample profile|survey)\b/.test(q)) {
    return 'The "Find your freelancer" guided survey asks 7 optional questions (with "Not sure yet" on every step) and ranks sample fictional profiles transparently by skills, budget, language, timeline, and working style. Clicking Contact only copies a draft intro message to your clipboard.';
  }

  // Score against FAQ items by keyword overlap
  let bestItem: FaqItem | null = null;
  let bestScore = 0;

  for (const item of FAQ_ITEMS) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw)) {
        score += kw.length > 4 ? 3 : 2;
      }
    }
    const qWords = item.question
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3);
    for (const w of qWords) {
      if (q.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore >= 2) {
    return bestItem.answer;
  }

  // Helpful fallback mentioning current screen + topics it can answer
  return 'I can help with: (1) fixing any flagged field in the Client 6-field Requirements Box, (2) Freelancer Solo vs Small startup brief formats, (3) how Confirmed / Unclear / Missing quote verification works, (4) Hinglish & the Vague-Term Lexicon, and (5) copying, downloading, or privacy. Try one of the quick prompts below!';
}

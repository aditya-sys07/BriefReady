import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeRequest,
  buildHighlightedSegments,
  detectUnsupportedScript,
  segmentClauses,
} from './analyzer';
import { formatClientQuestionsText, formatDraftBriefText } from './export';
import { buildFreelancerIntroMessage, matchFreelancers, SAMPLE_FREELANCERS } from './freelancers';
import { cloneDefaultLexicon } from './lexicon';
import { SAMPLE_REQUESTS, WORKED_EXAMPLE_TEXT } from './samples';
import { runBuiltInSelfTest } from './selfTest';
import { TO_BE_CONFIRMED } from './types';
import {
  applyVerificationGate,
  buildDraftBriefFromFindings,
  verifyFindingQuote,
} from './verification';

test('built-in self-test passes completely on worked example', () => {
  const report = runBuiltInSelfTest();
  assert.equal(report.allPassed, true, JSON.stringify(report.checks, null, 2));
});

test('worked example: "Build a modern website quickly." matches exact spec', () => {
  const res = analyzeRequest(WORKED_EXAMPLE_TEXT, 'website');

  const confirmed = res.findings.filter((f) => f.status === 'confirmed');
  const unclear = res.findings.filter((f) => f.status === 'unclear');
  const missing = res.findings.filter((f) => f.status === 'missing');

  assert.equal(confirmed.length, 1);
  assert.equal(confirmed[0].quote, 'website');
  assert.equal(
    WORKED_EXAMPLE_TEXT.slice(confirmed[0].startIndex!, confirmed[0].endIndex!),
    'website'
  );

  assert.equal(unclear.length, 2);
  assert.deepEqual(
    unclear.map((u) => u.quote),
    ['modern', 'quickly']
  );

  // Missing must include purpose, pages, features, content owner, deadline, budget, revisions, hosting, DoD
  assert.ok(missing.length >= 8);
  assert.equal(res.brief.deliverableOverview, 'website');
  assert.equal(res.brief.pagesScope, TO_BE_CONFIRMED);
  assert.equal(res.brief.features, TO_BE_CONFIRMED);
  assert.equal(res.brief.contentOwnership, TO_BE_CONFIRMED);
  assert.equal(res.brief.deadline, TO_BE_CONFIRMED);
  assert.equal(res.brief.budget, TO_BE_CONFIRMED);
  assert.equal(res.brief.revisions, TO_BE_CONFIRMED);
  assert.equal(res.brief.hostingConstraints, TO_BE_CONFIRMED);
  assert.equal(res.brief.definitionOfDone, TO_BE_CONFIRMED);

  // Question #1 exact match
  assert.equal(
    res.questions[0].text,
    'What launch date do you need, and which pages are essential?'
  );
  assert.ok(res.questions.length >= 5 && res.questions.length <= 8);
  assert.equal(res.integrity.verifiedPercent, 100);
  assert.equal(res.integrity.assumptionCount, 0);
});

test('Hinglish WhatsApp sample detects Hinglish vague terms without double-matching and preserves offsets', () => {
  const hinglishSample = SAMPLE_REQUESTS.find((s) => s.id === 'sample-hinglish')!;
  const res = analyzeRequest(hinglishSample.text, 'website');

  const confirmedQuotes = res.findings
    .filter((f) => f.status === 'confirmed')
    .map((f) => f.quote?.toLowerCase());
  const unclearQuotes = res.findings
    .filter((f) => f.status === 'unclear')
    .map((f) => f.quote?.toLowerCase());

  assert.ok(confirmedQuotes.includes('website'));
  assert.ok(confirmedQuotes.includes('contact form'));
  assert.ok(confirmedQuotes.includes('gallery'));

  assert.ok(unclearQuotes.includes('simple sa'));
  assert.ok(unclearQuotes.includes('jaldi'));
  assert.ok(unclearQuotes.includes('thoda'));
  assert.ok(unclearQuotes.includes('modern'));
  assert.ok(unclearQuotes.includes('budget friendly'));

  // Every quoted finding passes slice verification
  for (const f of res.findings) {
    assert.equal(verifyFindingQuote(hinglishSample.text, f), true);
  }

  // Brief must NOT include any unclear words
  const briefDump = Object.values(res.brief).join(' ').toLowerCase();
  assert.equal(briefDump.includes('jaldi'), false);
  assert.equal(briefDump.includes('modern'), false);
  assert.equal(briefDump.includes('budget friendly'), false);
});

test('partial-scope brief extracts dates, pages, features, budget, responsibility, and flags modal hedging', () => {
  const partial = SAMPLE_REQUESTS.find((s) => s.id === 'sample-partial')!;
  const res = analyzeRequest(partial.text, 'website');

  assert.notEqual(res.brief.deadline, TO_BE_CONFIRMED);
  assert.ok(res.brief.deadline.includes('15 May 2026'));
  assert.ok(res.brief.budget.includes('₹60,000'));
  assert.ok(res.brief.pagesScope.includes('5-page'));
  assert.ok(res.brief.features.toLowerCase().includes('appointment booking form'));
  assert.ok(res.brief.contentOwnership.toLowerCase().includes('doctor photos'));

  // "Maybe add a blog later if possible" should be Unclear, NOT in confirmed features
  const unclearDetails = res.findings
    .filter((f) => f.status === 'unclear')
    .map((f) => f.quote?.toLowerCase() ?? '');
  assert.ok(unclearDetails.some((q) => q.includes('maybe')));
  assert.equal(res.brief.features.toLowerCase().includes('blog'), false);

  // Revisions, hosting, and definition of done are still missing -> To be confirmed
  assert.equal(res.brief.revisions, TO_BE_CONFIRMED);
  assert.equal(res.brief.hostingConstraints, TO_BE_CONFIRMED);
  assert.equal(res.brief.definitionOfDone, TO_BE_CONFIRMED);
});

test('verification gate blocks any finding whose quote does not match originalText slice', () => {
  const text = 'Build a modern website quickly.';
  const { verifiedFindings, blockedCount } = applyVerificationGate(text, [
    {
      id: 'ok',
      status: 'confirmed',
      category: 'deliverable',
      label: 'Deliverable',
      detail: 'website',
      quote: 'website',
      startIndex: 15,
      endIndex: 22,
    },
    {
      id: 'bad-slice',
      status: 'confirmed',
      category: 'budget',
      label: 'Invented budget',
      detail: '$2000',
      quote: '$2000',
      startIndex: 0,
      endIndex: 5,
    },
    {
      id: 'missing-quote',
      status: 'unclear',
      category: 'tone_style',
      label: 'No quote',
      detail: 'fancy',
    },
  ]);

  assert.equal(verifiedFindings.length, 1);
  assert.equal(verifiedFindings[0].id, 'ok');
  assert.equal(blockedCount, 2);
});

test('buildDraftBriefFromFindings ignores unclear, missing, and dismissed items', () => {
  const brief = buildDraftBriefFromFindings([
    {
      id: '1',
      status: 'unclear',
      category: 'deadline',
      label: 'Vague',
      detail: 'ASAP',
      quote: 'ASAP',
      startIndex: 0,
      endIndex: 4,
    },
    {
      id: '2',
      status: 'confirmed',
      category: 'budget',
      label: 'Dismissed budget',
      detail: '₹50,000',
      isManual: true,
      dismissed: true,
    },
    {
      id: '3',
      status: 'confirmed',
      category: 'deliverable',
      label: 'Manual deliverable',
      detail: 'Landing page',
      isManual: true,
    },
  ]);

  assert.equal(brief.deliverableOverview, 'Landing page');
  assert.equal(brief.deadline, TO_BE_CONFIRMED);
  assert.equal(brief.budget, TO_BE_CONFIRMED);
});

test('Hindi Devanagari input triggers unsupported-script honest warning', () => {
  const hindi = 'मुझे एक अच्छी वेबसाइट जल्दी चाहिए';
  const script = detectUnsupportedScript(hindi);
  assert.equal(script.unsupported, true);

  const res = analyzeRequest(hindi, 'website');
  assert.equal(res.unsupportedScriptDetected, true);
  assert.ok(res.lowMatchWarning && res.lowMatchWarning.includes('Devanagari'));
});

test('linked highlight segmenter reconstructs originalText verbatim with zero drift', () => {
  const sample = 'Need a clean website with emojis 🚀🔥\nby 10 June 2026.';
  const res = analyzeRequest(sample, 'website');
  const segments = buildHighlightedSegments(sample, res.findings);
  const reconstructed = segments.map((s) => s.text).join('');
  assert.equal(reconstructed, sample);
});

test('clause segmenter preserves exact indices', () => {
  const text = 'Need a website. Budget ₹40k.\nQuickly please!';
  const clauses = segmentClauses(text);
  assert.equal(clauses.length, 3);
  for (const c of clauses) {
    assert.equal(text.slice(c.startIndex, c.endIndex), c.text);
  }
});

test('custom lexicon term addition and disabling work deterministically', () => {
  const customLex = cloneDefaultLexicon();
  customLex.push({
    id: 'custom-1',
    term: 'wow factor',
    category: 'style',
    reason: 'Custom vague term.',
    enabled: true,
    isCustom: true,
  });
  // Disable "modern"
  const modernEntry = customLex.find((l) => l.term === 'modern')!;
  modernEntry.enabled = false;

  const res = analyzeRequest('Need a modern website with wow factor.', 'website', customLex);
  const unclearQuotes = res.findings
    .filter((f) => f.status === 'unclear')
    .map((f) => f.quote?.toLowerCase());
  assert.equal(unclearQuotes.includes('modern'), false);
  assert.equal(unclearQuotes.includes('wow factor'), true);
});

test('export formatters output plain text / markdown cleanly with draft notice', () => {
  const res = analyzeRequest(WORKED_EXAMPLE_TEXT, 'website');
  const md = formatDraftBriefText(res.brief, 'website', 'md');
  assert.ok(md.includes('Working draft for your review'));
  assert.ok(md.includes('To be confirmed'));

  const wa = formatClientQuestionsText(res.questions, 'whatsapp');
  const email = formatClientQuestionsText(res.questions, 'email');
  assert.ok(wa.includes('1. What launch date do you need'));
  assert.ok(email.includes('Subject:'));
});

test('Find-a-Freelancer matcher returns top 4 sample profiles with transparent reasons and no fake percentages', () => {
  assert.ok(SAMPLE_FREELANCERS.length >= 12);
  const matches = matchFreelancers({
    projectNeed: 'Dental clinic marketing website',
    projectType: 'website',
    skills: ['Web Design & UI', 'Booking & Forms Setup'],
    budgetBand: '25k_75k',
    urgency: 'standard_3_6w',
    language: 'Hinglish',
    experience: 'mid_level',
    workingStyle: 'async_first',
  });

  assert.equal(matches.length, 4);
  assert.ok(['Strong match', 'Good match', 'Partial match'].includes(matches[0].tier));
  assert.ok(matches[0].whyMatched.length >= 3);

  const introWithoutBrief = buildFreelancerIntroMessage(
    matches[0].freelancer,
    {
      projectNeed: 'Dental clinic website',
      projectType: 'website',
      skills: ['Web Design & UI'],
      budgetBand: '25k_75k',
      urgency: 'standard_3_6w',
      language: 'Hinglish',
      experience: 'not_sure',
      workingStyle: 'not_sure',
    },
    { attachBrief: false, briefSummaryText: 'SECRET BRIEF' }
  );
  assert.equal(introWithoutBrief.includes('SECRET BRIEF'), false);

  const introWithBrief = buildFreelancerIntroMessage(
    matches[0].freelancer,
    {
      projectNeed: 'Dental clinic website',
      projectType: 'website',
      skills: ['Web Design & UI'],
      budgetBand: '25k_75k',
      urgency: 'standard_3_6w',
      language: 'Hinglish',
      experience: 'not_sure',
      workingStyle: 'not_sure',
    },
    { attachBrief: true, briefSummaryText: 'CONFIRMED BRIEF SUMMARY' }
  );
  assert.ok(introWithBrief.includes('CONFIRMED BRIEF SUMMARY'));
});

test('Client 6-mandatory-field Missing-info check flags blank and vague fields, and passes concrete briefs', async () => {
  const {
    checkClientRequirements,
    formatClientCompleteBrief,
    SAMPLE_CLIENT_COMPLETE,
    SAMPLE_CLIENT_INCOMPLETE,
  } = await import('./clientBrief');

  const incomplete = checkClientRequirements(SAMPLE_CLIENT_INCOMPLETE);
  assert.equal(incomplete.isComplete, false);
  assert.equal(incomplete.missingCount, 2); // coreFeatures & contentOwner blank
  assert.equal(incomplete.unclearCount, 4); // modern, a few/simple, quickly/ASAP, budget friendly

  const complete = checkClientRequirements(SAMPLE_CLIENT_COMPLETE);
  assert.equal(complete.isComplete, true);
  assert.equal(complete.confirmedCount, 6);
  assert.equal(complete.issues.length, 0);

  const exported = formatClientCompleteBrief(SAMPLE_CLIENT_COMPLETE, 'md');
  assert.ok(exported.includes('BrightSmile Dental Clinic Website'));
  assert.ok(exported.includes('₹55,000 – ₹70,000'));
});

test('Small startup team brief format includes team coordination fields in export', () => {
  const res = analyzeRequest(WORKED_EXAMPLE_TEXT, 'website');
  const teamMd = formatDraftBriefText(res.brief, 'website', 'md', 'startup', {
    projectLead: 'Aditi Rao',
    stakeholdersApprovers: TO_BE_CONFIRMED,
    qaAndHandoffOwner: TO_BE_CONFIRMED,
    milestoneCheckpoints: 'Week 1 Wireframe, Week 3 Launch',
  });
  assert.ok(teamMd.includes('Team Brief Format'));
  assert.ok(teamMd.includes('Team Coordination'));
  assert.ok(teamMd.includes('Aditi Rao'));
  assert.ok(teamMd.includes('To be confirmed'));
});

test('Deterministic Chatbot answers workflow, client fields, solo vs startup, honesty, and privacy questions', async () => {
  const { answerBriefReadyQuestion } = await import('./chatbot');

  const a1 = answerBriefReadyQuestion('What are the 6 mandatory client fields?', 'client');
  assert.ok(a1.includes('Project Goal') && a1.includes('Budget Range'));

  const a2 = answerBriefReadyQuestion('Solo freelancer vs small startup?', 'freelancer_choose');
  assert.ok(a2.includes('Team brief format'));

  const a3 = answerBriefReadyQuestion('Is my data sent to a server?', 'landing');
  assert.ok(a3.toLowerCase().includes('locally in your browser'));

  const a4 = answerBriefReadyQuestion('hello', 'login');
  assert.ok(a4.includes('Choose your role'));
});

test('Client validation rejects non-answers like "My name is Aditya", gibberish, and irrelevant inputs across all 6 fields', async () => {
  const { checkClientRequirements, createEmptyClientRequirements } = await import('./clientBrief');

  const nonAnswerReq = {
    ...createEmptyClientRequirements(),
    goalAndOverview: 'My name is Aditya',
    pagesAndScope: 'My name is Aditya',
    coreFeatures: 'My name is Aditya',
    contentOwner: 'My name is Aditya',
    targetDeadline: 'My name is Aditya',
    budgetRange: 'My name is Aditya',
  };

  const res = checkClientRequirements(nonAnswerReq);
  assert.equal(res.isComplete, false);
  assert.equal(res.confirmedCount, 0);
  assert.equal(res.unclearCount, 6);
  assert.equal(res.fieldStatus.goalAndOverview, 'unclear');
  assert.ok(res.issues[0].message.toLowerCase().includes('introduction'));

  // Also test filler, gibberish, bare numbers, and underspecified goals
  const weakReq = {
    ...createEmptyClientRequirements(),
    goalAndOverview: 'I want a website',
    pagesAndScope: 'asdfghjkl',
    coreFeatures: 'not sure',
    contentOwner: 'some random person',
    targetDeadline: '123',
    budgetRange: '123',
  };
  const weakRes = checkClientRequirements(weakReq);
  assert.equal(weakRes.isComplete, false);
  assert.equal(weakRes.confirmedCount, 0);
  assert.equal(weakRes.unclearCount, 6);
});

test('Proactive Chatbot flag alert builders create tailored help alerts for flagged Client and Freelancer states', async () => {
  const { checkClientRequirements, createEmptyClientRequirements, SAMPLE_CLIENT_COMPLETE } =
    await import('./clientBrief');
  const { buildClientFlagAlert, buildFreelancerFlagAlert, answerBriefReadyQuestion } =
    await import('./chatbot');

  const flaggedClient = checkClientRequirements({
    ...createEmptyClientRequirements(),
    goalAndOverview: 'My name is Aditya',
  });
  const typedUnclear = flaggedClient.issues.filter((i) => i.severity === 'unclear');
  const clientAlert = buildClientFlagAlert(typedUnclear);
  assert.ok(clientAlert !== null);
  assert.ok(clientAlert!.summary.includes('Project Goal & Overview'));
  assert.ok(clientAlert!.guidance.includes('Project Goal & Overview'));

  const cleanClient = checkClientRequirements(SAMPLE_CLIENT_COMPLETE);
  assert.equal(buildClientFlagAlert(cleanClient.issues), null);

  const freelancerAnalysis = analyzeRequest(WORKED_EXAMPLE_TEXT, 'website');
  const freelancerAlert = buildFreelancerFlagAlert(
    freelancerAnalysis.findings,
    freelancerAnalysis.lowMatchWarning
  );
  assert.ok(freelancerAlert !== null);
  assert.ok(freelancerAlert!.summary.includes('2 vague phrase(s)'));
  assert.ok(freelancerAlert!.guidance.includes('modern'));

  const goalHelp = answerBriefReadyQuestion('How do I write Project Goal & Overview?', 'client');
  assert.ok(goalHelp.includes('what you are building and who it is for'));
});

test('Client deadline requires 4-digit year for calendar dates ("25th may" is flagged Unclear) and goal suggestions pass as Confirmed', async () => {
  const { checkClientRequirements, createEmptyClientRequirements, getGoalSuggestions } =
    await import('./clientBrief');

  const noYear = checkClientRequirements({
    ...createEmptyClientRequirements(),
    targetDeadline: '25th may',
  });
  assert.equal(noYear.fieldStatus.targetDeadline, 'unclear');
  const dlIssue = noYear.issues.find((i) => i.fieldKey === 'targetDeadline');
  assert.ok(dlIssue && dlIssue.message.toLowerCase().includes('year'));

  const withYear = checkClientRequirements({
    ...createEmptyClientRequirements(),
    targetDeadline: 'Target launch: 25 May 2026',
  });
  assert.equal(withYear.fieldStatus.targetDeadline, 'confirmed');

  const suggestions = getGoalSuggestions('dental clinic', 'website');
  assert.equal(suggestions.length, 3);
  const pickedCheck = checkClientRequirements({
    ...createEmptyClientRequirements(),
    goalAndOverview: suggestions[0],
  });
  assert.equal(pickedCheck.fieldStatus.goalAndOverview, 'confirmed');
});

test('Freelancer analyzer extracts Confirmed facts from real-world messages with ordinal dates, team ownership, and 50k budgets', () => {
  const msg =
    'Need a 5-page website for our dental clinic by 25th May 2026. Pages: Home, Treatments, Doctors, Pricing, and Contact. Features: appointment request form and clickable WhatsApp button. Our clinic team will share doctor photos and logo. Budget is 50k.';
  const res = analyzeRequest(msg, 'website');
  assert.equal(res.integrity.verifiedPercent, 100);
  const confirmedCats = new Set(
    res.findings.filter((f) => f.status === 'confirmed').map((f) => f.category)
  );
  assert.ok(confirmedCats.has('deliverable'));
  assert.ok(confirmedCats.has('scope_pages'));
  assert.ok(confirmedCats.has('features'));
  assert.ok(confirmedCats.has('content_owner'));
  assert.ok(confirmedCats.has('deadline'));
  assert.ok(confirmedCats.has('budget'));
  assert.ok(res.findings.some((f) => f.status === 'missing' && f.category === 'revisions'));
});

test('First-time freelancer FAQs and tailored chatbot prompts answer Day-1 onboarding questions', async () => {
  const { FAQ_ITEMS, FREELANCER_QUICK_PROMPTS, answerBriefReadyQuestion } = await import(
    './chatbot'
  );
  assert.ok(FAQ_ITEMS.length >= 11);
  assert.equal(FREELANCER_QUICK_PROMPTS.length, 5);
  assert.ok(FAQ_ITEMS.some((item) => item.id === 'faq-first-message'));
  assert.ok(FAQ_ITEMS.some((item) => item.id === 'faq-to-be-confirmed'));
  assert.ok(FAQ_ITEMS.some((item) => item.id === 'faq-polite-questions'));
  assert.ok(FAQ_ITEMS.some((item) => item.id === 'faq-custom-lexicon'));
  assert.ok(FAQ_ITEMS.some((item) => item.id === 'faq-auto-send'));

  const pasteAns = answerBriefReadyQuestion('What message should I paste first?', 'freelancer_solo');
  assert.ok(pasteAns.toLowerCase().includes('raw') || pasteAns.toLowerCase().includes('whatsapp'));

  const tbcAns = answerBriefReadyQuestion(
    'Why does my brief say “To be confirmed”?',
    'freelancer_solo'
  );
  assert.ok(tbcAns.toLowerCase().includes('protect') || tbcAns.toLowerCase().includes('to be confirmed'));

  const politeAns = answerBriefReadyQuestion(
    'How do I send questions politely to a client?',
    'freelancer_solo'
  );
  assert.ok(politeAns.toLowerCase().includes('whatsapp') || politeAns.toLowerCase().includes('email'));

  const autoSendAns = answerBriefReadyQuestion(
    'Will BriefReady automatically message my client?',
    'freelancer_solo'
  );
  assert.ok(autoSendAns.toLowerCase().includes('never'));
});

test('Client calendar date helpers format local dates and parse ISO, day-first, and month-first strings', async () => {
  const {
    getLocalTodayIso,
    formatCalendarDateToBriefText,
    extractIsoDateIfPresent,
  } = await import('./clientBrief');

  // Local date uses local year/month/day (never UTC shift)
  const localMidnight = new Date(2026, 4, 25, 0, 5, 0);
  assert.equal(getLocalTodayIso(localMidnight), '2026-05-25');

  // Formatter produces concrete date string and passes non-ISO inputs through untouched
  assert.equal(formatCalendarDateToBriefText('2026-05-25'), 'Target launch: 25 May 2026');
  assert.equal(formatCalendarDateToBriefText('not-a-date'), 'not-a-date');

  // Extractor handles ISO, day-first (with ordinals), and month-first formats
  assert.equal(extractIsoDateIfPresent('Launch by 2026-06-14'), '2026-06-14');
  assert.equal(extractIsoDateIfPresent('Target launch: 25th May 2026'), '2026-05-25');
  assert.equal(extractIsoDateIfPresent('Need this live by May 25, 2026'), '2026-05-25');
  assert.equal(extractIsoDateIfPresent('Target: Sept 3, 2026'), '2026-09-03');
  assert.equal(extractIsoDateIfPresent('ASAP please'), '');
  assert.equal(extractIsoDateIfPresent('25th May'), '');
});

test('toggleCommaListItem strips leading conjunctions ("and "/"& ") so toggling chips never duplicates items', async () => {
  const { toggleCommaListItem } = await import('./clientBrief');

  const initial = '5 pages: Home, Treatments, Doctors, Pricing, and Contact.';
  const removedContact = toggleCommaListItem(initial, 'Contact', {
    isCountedPagesField: true,
    projectType: 'website',
  });
  assert.equal(removedContact, '4 pages: Home, Treatments, Doctors, Pricing.');

  const addedBack = toggleCommaListItem(removedContact, 'Contact', {
    isCountedPagesField: true,
    projectType: 'website',
  });
  assert.equal(addedBack, '5 pages: Home, Treatments, Doctors, Pricing, Contact.');

  const singlePage = toggleCommaListItem('', 'Home', {
    isCountedPagesField: true,
    projectType: 'website',
  });
  assert.equal(singlePage, '1 page: Home.');

  const emptied = toggleCommaListItem(singlePage, 'Home', {
    isCountedPagesField: true,
    projectType: 'website',
  });
  assert.equal(emptied, '');

  const featRemoved = toggleCommaListItem('Contact form, & WhatsApp button.', 'WhatsApp button', {
    isCountedPagesField: false,
    projectType: 'website',
  });
  assert.equal(featRemoved, 'Contact form.');
});

test('buildDraftBriefFromFindings enforces To be confirmed when field override is blank or whitespace', () => {
  const brief = buildDraftBriefFromFindings(
    [
      {
        id: '1',
        status: 'confirmed',
        category: 'deliverable',
        label: 'Deliverable',
        detail: 'website',
        quote: 'website',
        startIndex: 0,
        endIndex: 7,
      },
    ],
    {
      deliverableOverview: '   ',
      budget: '   ',
      deadline: '25 May 2026',
    }
  );
  assert.equal(brief.deliverableOverview, TO_BE_CONFIRMED);
  assert.equal(brief.budget, TO_BE_CONFIRMED);
  assert.equal(brief.deadline, '25 May 2026');
});

test('Negation guard: "We do not need a blog or payments. Just a simple logo, no more than 2 revisions." excludes blog/payments while keeping logo and 2 revisions Confirmed', () => {
  const text =
    'We do not need a blog or payments. Just a simple logo, no more than 2 revisions.';
  const res = analyzeRequest(text, 'website');

  const confirmed = res.findings.filter((f) => f.status === 'confirmed');
  const unclear = res.findings.filter((f) => f.status === 'unclear');
  const confirmedText = confirmed.map((f) => f.detail.toLowerCase());

  // blog and payments must NOT be Confirmed and must NOT enter brief.features or checklist
  assert.equal(confirmedText.some((d) => d.includes('blog')), false);
  assert.equal(confirmedText.some((d) => d.includes('payment')), false);
  assert.equal(res.brief.features.toLowerCase().includes('blog'), false);
  assert.equal(res.brief.features.toLowerCase().includes('payment'), false);
  assert.equal(res.brief.features, TO_BE_CONFIRMED);
  assert.equal(
    res.checklist.some((c) => c.value.toLowerCase().includes('blog')),
    false
  );

  // blog & payments should be flagged as Unclear exclusions with verbatim quotes
  const blogUnclear = unclear.find((f) => f.detail.toLowerCase() === 'blog');
  const paymentsUnclear = unclear.find((f) => f.detail.toLowerCase() === 'payments');
  assert.ok(blogUnclear, 'Expected "blog" to be flagged Unclear');
  assert.ok(paymentsUnclear, 'Expected "payments" to be flagged Unclear');
  assert.ok(blogUnclear!.flagReason?.includes('EXCLUDE'));
  assert.ok(blogUnclear!.quote?.toLowerCase().includes('do not need'));
  assert.ok(paymentsUnclear!.flagReason?.includes('EXCLUDE'));

  // logo and 2 revisions (limit phrase exception) must remain Confirmed
  assert.ok(confirmed.some((f) => f.category === 'deliverable' && f.quote?.toLowerCase() === 'logo'));
  assert.ok(confirmed.some((f) => f.category === 'revisions' && f.quote?.toLowerCase() === '2 revisions'));
  assert.equal(res.brief.deliverableOverview.toLowerCase(), 'logo');
  assert.equal(res.brief.revisions.toLowerCase(), '2 revisions');

  // Client Questions should confirm the exclusion as out of scope
  assert.ok(
    res.questions.some(
      (q) =>
        q.text.toLowerCase().includes('blog') &&
        q.text.toLowerCase().includes('out of scope')
    ),
    `Expected exclusion confirmation question, got: ${JSON.stringify(res.questions.map((q) => q.text))}`
  );

  // 100% slice verification gate
  assert.equal(res.integrity.verifiedPercent, 100);
  for (const f of res.findings) {
    assert.equal(verifyFindingQuote(text, f), true);
  }
});

test('Negation guard (Hinglish): "Website bana do, blog nahi chahiye, contact form chahiye." excludes blog and confirms website + contact form', () => {
  const text = 'Website bana do, blog nahi chahiye, contact form chahiye.';
  const res = analyzeRequest(text, 'website');

  const confirmed = res.findings.filter((f) => f.status === 'confirmed');
  const unclear = res.findings.filter((f) => f.status === 'unclear');

  assert.equal(
    confirmed.some((f) => f.detail.toLowerCase().includes('blog')),
    false
  );
  assert.equal(res.brief.features.toLowerCase().includes('blog'), false);
  assert.ok(
    unclear.some(
      (f) =>
        f.detail.toLowerCase() === 'blog' &&
        f.flagReason?.includes('EXCLUDE') &&
        f.quote?.toLowerCase().includes('nahi chahiye')
    )
  );
  assert.ok(confirmed.some((f) => f.detail.toLowerCase() === 'website'));
  assert.ok(confirmed.some((f) => f.detail.toLowerCase() === 'contact form'));
  assert.ok(res.brief.features.toLowerCase().includes('contact form'));
  assert.equal(res.integrity.verifiedPercent, 100);
  for (const f of res.findings) {
    assert.equal(verifyFindingQuote(text, f), true);
  }
});

test('Negation guard (clause boundary): "Build a website without a login page, with a gallery." excludes login and confirms gallery', () => {
  const text = 'Build a website without a login page, with a gallery.';
  const res = analyzeRequest(text, 'website');

  const confirmed = res.findings.filter((f) => f.status === 'confirmed');
  const unclear = res.findings.filter((f) => f.status === 'unclear');

  assert.equal(
    confirmed.some((f) => f.detail.toLowerCase().includes('login')),
    false
  );
  assert.equal(res.brief.features.toLowerCase().includes('login'), false);
  assert.ok(
    unclear.some(
      (f) =>
        f.detail.toLowerCase().includes('login') &&
        f.flagReason?.includes('EXCLUDE') &&
        f.quote?.toLowerCase().includes('without')
    )
  );
  assert.ok(confirmed.some((f) => f.detail.toLowerCase() === 'website'));
  assert.ok(confirmed.some((f) => f.detail.toLowerCase() === 'gallery'));
  assert.ok(res.brief.features.toLowerCase().includes('gallery'));
  assert.equal(res.integrity.verifiedPercent, 100);
  for (const f of res.findings) {
    assert.equal(verifyFindingQuote(text, f), true);
  }
});

test('Negation guard (no false positives): "I need a blog and a contact form." confirms both features', () => {
  const text = 'I need a blog and a contact form.';
  const res = analyzeRequest(text, 'website');

  const confirmedDetails = res.findings
    .filter((f) => f.status === 'confirmed')
    .map((f) => f.detail.toLowerCase());

  assert.ok(confirmedDetails.includes('blog'));
  assert.ok(confirmedDetails.includes('contact form'));
  assert.ok(res.brief.features.toLowerCase().includes('blog'));
  assert.ok(res.brief.features.toLowerCase().includes('contact form'));
  assert.equal(res.integrity.verifiedPercent, 100);
});

test('Negation guard applies across other features like animations and admin panel', () => {
  const text = 'Build a website. Skip animations and avoid an admin panel.';
  const res = analyzeRequest(text, 'website');

  const confirmed = res.findings.filter((f) => f.status === 'confirmed');
  const unclear = res.findings.filter((f) => f.status === 'unclear');

  assert.equal(confirmed.some((f) => f.detail.toLowerCase().includes('animation')), false);
  assert.equal(confirmed.some((f) => f.detail.toLowerCase().includes('admin panel')), false);
  assert.ok(unclear.some((f) => f.detail.toLowerCase() === 'animations' && f.flagReason?.includes('EXCLUDE')));
  assert.ok(unclear.some((f) => f.detail.toLowerCase() === 'admin panel' && f.flagReason?.includes('EXCLUDE')));
  assert.equal(res.brief.features, TO_BE_CONFIRMED);
  assert.equal(res.integrity.verifiedPercent, 100);
});

test('Mobile App & General recognize standalone "app" (and iOS/Android app) with strict word boundaries', () => {
  const mobileRes = analyzeRequest('build an app ASAP', 'mobile_app');
  const mobileConfirmed = mobileRes.findings.filter((f) => f.status === 'confirmed');
  assert.equal(mobileConfirmed.length, 1);
  assert.equal(mobileConfirmed[0].category, 'deliverable');
  assert.equal(mobileConfirmed[0].quote, 'app');
  assert.equal('build an app ASAP'.slice(mobileConfirmed[0].startIndex!, mobileConfirmed[0].endIndex!), 'app');
  assert.equal(mobileRes.brief.deliverableOverview, 'app');
  assert.ok(mobileRes.findings.some((f) => f.status === 'unclear' && f.quote === 'ASAP'));
  assert.equal(mobileRes.integrity.verifiedPercent, 100);

  // General project type also recognizes standalone "app"
  const generalRes = analyzeRequest('build an app ASAP', 'general');
  assert.ok(
    generalRes.findings.some(
      (f) => f.status === 'confirmed' && f.category === 'deliverable' && f.quote === 'app'
    )
  );
  assert.equal(generalRes.integrity.verifiedPercent, 100);

  // iOS app and Android app match verbatim
  const iosRes = analyzeRequest('Need an iOS app for bookings.', 'mobile_app');
  assert.ok(
    iosRes.findings.some(
      (f) => f.status === 'confirmed' && f.category === 'deliverable' && f.quote === 'iOS app'
    )
  );

  // Word boundaries: must NOT match "app" inside "apple" or "WhatsApp", and must NOT match "application form" as a mobile app
  const boundaryText = 'Need an apple orchard portal with an application form and WhatsApp button.';
  const boundaryRes = analyzeRequest(boundaryText, 'mobile_app');
  const boundaryDeliverables = boundaryRes.findings.filter(
    (f) => f.status === 'confirmed' && f.category === 'deliverable'
  );
  assert.equal(boundaryDeliverables.length, 0);
  assert.equal(boundaryRes.integrity.verifiedPercent, 100);
});





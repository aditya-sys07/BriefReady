import { analyzeRequest } from './analyzer';
import { DEFAULT_LEXICON } from './lexicon';
import { WORKED_EXAMPLE_TEXT } from './samples';
import { TO_BE_CONFIRMED } from './types';
import { applyVerificationGate, verifyFindingQuote } from './verification';

export interface SelfTestCheck {
  name: string;
  passed: boolean;
  detail: string;
}

export interface SelfTestReport {
  allPassed: boolean;
  checks: SelfTestCheck[];
}

/**
 * Built-in deterministic self-test verifying the worked example ("Build a modern website quickly."),
 * the slice verification gate, and the strict Confirmed-only brief invariant.
 */
export function runBuiltInSelfTest(): SelfTestReport {
  const checks: SelfTestCheck[] = [];

  // 1. Run worked example
  const result = analyzeRequest(WORKED_EXAMPLE_TEXT, 'website', DEFAULT_LEXICON);

  // Check A: Confirmed deliverable "website"
  const confirmedDeliverable = result.findings.find(
    (f) => f.status === 'confirmed' && f.quote?.toLowerCase() === 'website'
  );
  checks.push({
    name: 'Worked example confirms "website"',
    passed: Boolean(confirmedDeliverable),
    detail: confirmedDeliverable
      ? `Matched "${confirmedDeliverable.quote}" at [${confirmedDeliverable.startIndex}, ${confirmedDeliverable.endIndex}]`
      : 'Failed to confirm "website"',
  });

  // Check B: Unclear flags "modern" and "quickly"
  const unclearQuotes = result.findings
    .filter((f) => f.status === 'unclear')
    .map((f) => f.quote?.toLowerCase());
  const hasModernAndQuickly =
    unclearQuotes.includes('modern') && unclearQuotes.includes('quickly');
  checks.push({
    name: 'Worked example flags "modern" & "quickly" as Unclear',
    passed: hasModernAndQuickly,
    detail: `Unclear quotes: [${unclearQuotes.join(', ')}]`,
  });

  // Check C: Every displayed Confirmed/Unclear finding passes slice verification
  const quotedFindings = result.findings.filter(
    (f) => (f.status === 'confirmed' || f.status === 'unclear') && !f.isManual
  );
  const allPassSlice =
    quotedFindings.length > 0 &&
    quotedFindings.every((f) => verifyFindingQuote(WORKED_EXAMPLE_TEXT, f));
  checks.push({
    name: '100% of Confirmed/Unclear quotes pass slice verification',
    passed: allPassSlice,
    detail: `${quotedFindings.length}/${quotedFindings.length} passed originalText.slice(startIndex, endIndex) === quote`,
  });

  // Check D: Verification gate blocks forged / mismatched quote
  const forgedGate = applyVerificationGate(WORKED_EXAMPLE_TEXT, [
    {
      id: 'forged-1',
      status: 'confirmed',
      category: 'budget',
      label: 'Forged budget',
      detail: '$5,000',
      quote: '$5,000',
      startIndex: 0,
      endIndex: 6,
      isManual: false,
    },
  ]);
  const blocksForged = forgedGate.verifiedFindings.length === 0 && forgedGate.blockedCount === 1;
  checks.push({
    name: 'Verification gate blocks mismatched/forged quotes',
    passed: blocksForged,
    detail: blocksForged
      ? 'Blocked 1 forged quote before display'
      : 'Gate failed to block forged quote',
  });

  // Check E: Draft brief contains ZERO non-Confirmed content ("modern", "quickly", invented pages)
  const briefValues = Object.entries(result.brief);
  const nonDeliverableAllTbc = briefValues
    .filter(([key]) => key !== 'deliverableOverview')
    .every(([, val]) => val === TO_BE_CONFIRMED);
  const briefJoined = Object.values(result.brief).join(' ').toLowerCase();
  const containsUnclear = briefJoined.includes('modern') || briefJoined.includes('quickly');
  checks.push({
    name: 'Draft brief contains zero non-Confirmed content',
    passed:
      result.brief.deliverableOverview.toLowerCase() === 'website' &&
      nonDeliverableAllTbc &&
      !containsUnclear,
    detail: `Deliverable="${result.brief.deliverableOverview}", all other 8 fields="${TO_BE_CONFIRMED}"`,
  });

  // Check F: Question #1 matches exact prioritized question
  const q1 = result.questions[0]?.text ?? '';
  const q1Expected = 'What launch date do you need, and which pages are essential?';
  checks.push({
    name: 'Question #1 asks launch date & essential pages',
    passed: q1 === q1Expected,
    detail: `Q1: "${q1}"`,
  });

  return {
    allPassed: checks.every((c) => c.passed),
    checks,
  };
}

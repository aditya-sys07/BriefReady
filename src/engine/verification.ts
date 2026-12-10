import {
  ChecklistItem,
  DraftBriefFields,
  Finding,
  IntegrityStats,
  TO_BE_CONFIRMED,
} from './types';

/**
 * NON-NEGOTIABLE HONESTY GATE #2:
 * Every non-manual Confirmed or Unclear finding must carry { quote, startIndex, endIndex }
 * and strictly satisfy originalText.slice(startIndex, endIndex) === quote.
 */
export function verifyFindingQuote(originalText: string, finding: Finding): boolean {
  if (finding.status === 'missing') {
    return true;
  }
  if (finding.isManual) {
    return true;
  }
  if (
    typeof finding.quote !== 'string' ||
    finding.quote.length === 0 ||
    typeof finding.startIndex !== 'number' ||
    typeof finding.endIndex !== 'number' ||
    !Number.isInteger(finding.startIndex) ||
    !Number.isInteger(finding.endIndex)
  ) {
    return false;
  }
  if (
    finding.startIndex < 0 ||
    finding.endIndex <= finding.startIndex ||
    finding.endIndex > originalText.length
  ) {
    return false;
  }
  return originalText.slice(finding.startIndex, finding.endIndex) === finding.quote;
}

/**
 * Filters out any non-manual Confirmed/Unclear finding that fails slice verification.
 * Returns both the safe displayable findings and the exact count of blocked findings.
 */
export function applyVerificationGate(
  originalText: string,
  findings: Finding[]
): { verifiedFindings: Finding[]; blockedCount: number } {
  const verifiedFindings: Finding[] = [];
  let blockedCount = 0;

  for (const finding of findings) {
    if (verifyFindingQuote(originalText, finding)) {
      verifiedFindings.push(finding);
    } else {
      blockedCount += 1;
    }
  }

  return { verifiedFindings, blockedCount };
}

/**
 * Computes real integrity statistics from the currently displayed findings.
 * Never hardcoded — always calculated live from the verification gate.
 */
export function computeIntegrityStats(
  originalText: string,
  findings: Finding[],
  blockedCount = 0
): IntegrityStats {
  const activeQuoted = findings.filter(
    (f) =>
      !f.dismissed &&
      (f.status === 'confirmed' || f.status === 'unclear') &&
      !f.isManual
  );

  let verifiedQuoteCount = 0;
  for (const item of activeQuoted) {
    if (verifyFindingQuote(originalText, item)) {
      verifiedQuoteCount += 1;
    }
  }

  const totalQuotedFindings = activeQuoted.length;
  const allQuotesValid = verifiedQuoteCount === totalQuotedFindings;
  const verifiedPercent =
    totalQuotedFindings === 0
      ? 100
      : Math.round((verifiedQuoteCount / totalQuotedFindings) * 100);

  return {
    verifiedQuoteCount,
    totalQuotedFindings,
    blockedCount,
    verifiedPercent,
    assumptionCount: 0,
    allQuotesValid,
  };
}

/**
 * NON-NEGOTIABLE HONESTY GATE #3:
 * The draft brief reads ONLY from active findings currently labeled Confirmed.
 * Every unresolved field reads exactly "To be confirmed".
 * Unclear, Missing, and example options NEVER enter the brief.
 */
export function buildDraftBriefFromFindings(
  findings: Finding[],
  manualOverrides?: Partial<DraftBriefFields>
): DraftBriefFields {
  const confirmed = findings.filter((f) => !f.dismissed && f.status === 'confirmed');

  const joinByCategories = (categories: Finding['category'][]): string => {
    const matches = confirmed
      .filter((f) => categories.includes(f.category))
      .map((f) => f.detail.trim())
      .filter(Boolean);

    if (matches.length === 0) {
      return TO_BE_CONFIRMED;
    }

    // Deduplicate identical strings case-insensitively while preserving order
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const m of matches) {
      const key = m.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(m);
      }
    }
    return unique.join('; ');
  };

  const base: DraftBriefFields = {
    deliverableOverview: joinByCategories(['deliverable', 'purpose']),
    pagesScope: joinByCategories(['scope_pages']),
    features: joinByCategories(['features']),
    contentOwnership: joinByCategories(['content_owner']),
    deadline: joinByCategories(['deadline']),
    budget: joinByCategories(['budget']),
    revisions: joinByCategories(['revisions']),
    hostingConstraints: joinByCategories(['hosting_constraints']),
    definitionOfDone: joinByCategories(['definition_of_done']),
  };

  if (!manualOverrides) {
    return base;
  }

  // Apply explicit user edits in Tab 2, falling back to exact "To be confirmed" if cleared
  const merged = { ...base };
  (Object.keys(base) as Array<keyof DraftBriefFields>).forEach((key) => {
    const override = manualOverrides[key];
    if (typeof override === 'string') {
      const trimmed = override.trim();
      merged[key] = trimmed.length > 0 ? trimmed : TO_BE_CONFIRMED;
    }
  });
  return merged;
}

/**
 * Builds the deliverables & sign-off checklist strictly from the Confirmed-only draft brief.
 * Highlights the 5 critical alignment points:
 * Deliverables, Revisions, Deadline, Content Owner, Definition of Done.
 */
export function buildChecklistFromBrief(
  brief: DraftBriefFields,
  checkedMap: Record<string, boolean> = {},
  customItems: ChecklistItem[] = []
): ChecklistItem[] {
  const coreSpecs: Array<{
    id: string;
    fieldKey: keyof DraftBriefFields;
    label: string;
    keyFocus: boolean;
  }> = [
    {
      id: 'chk-deliverables',
      fieldKey: 'deliverableOverview',
      label: 'Deliverables',
      keyFocus: true,
    },
    {
      id: 'chk-pages-scope',
      fieldKey: 'pagesScope',
      label: 'Pages / Scope',
      keyFocus: false,
    },
    {
      id: 'chk-features',
      fieldKey: 'features',
      label: 'Core Features',
      keyFocus: false,
    },
    {
      id: 'chk-content-owner',
      fieldKey: 'contentOwnership',
      label: 'Content Owner',
      keyFocus: true,
    },
    {
      id: 'chk-deadline',
      fieldKey: 'deadline',
      label: 'Deadline',
      keyFocus: true,
    },
    {
      id: 'chk-budget',
      fieldKey: 'budget',
      label: 'Budget',
      keyFocus: false,
    },
    {
      id: 'chk-revisions',
      fieldKey: 'revisions',
      label: 'Revisions',
      keyFocus: true,
    },
    {
      id: 'chk-hosting',
      fieldKey: 'hostingConstraints',
      label: 'Hosting / Constraints',
      keyFocus: false,
    },
    {
      id: 'chk-dod',
      fieldKey: 'definitionOfDone',
      label: 'Definition of Done',
      keyFocus: true,
    },
  ];

  const baseItems: ChecklistItem[] = coreSpecs.map((spec) => {
    const val = brief[spec.fieldKey] || TO_BE_CONFIRMED;
    const isConfirmed = val !== TO_BE_CONFIRMED;
    return {
      id: spec.id,
      fieldKey: spec.fieldKey,
      label: spec.label,
      value: val,
      isConfirmed,
      keyFocus: spec.keyFocus,
      checked: checkedMap[spec.id] ?? false,
    };
  });

  return [...baseItems, ...customItems];
}

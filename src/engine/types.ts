export type ProjectType =
  | 'website'
  | 'mobile_app'
  | 'design_branding'
  | 'content_copy'
  | 'general';

export type FindingStatus = 'confirmed' | 'unclear' | 'missing';

export type FindingCategory =
  | 'deliverable'
  | 'purpose'
  | 'scope_pages'
  | 'features'
  | 'content_owner'
  | 'deadline'
  | 'budget'
  | 'revisions'
  | 'hosting_constraints'
  | 'definition_of_done'
  | 'tone_style'
  | 'other';

export interface Finding {
  id: string;
  status: FindingStatus;
  category: FindingCategory;
  label: string;
  detail: string;
  quote?: string;
  startIndex?: number;
  endIndex?: number;
  flagReason?: string;
  isExclusion?: boolean;
  isManual?: boolean;
  dismissed?: boolean;
}

export type LexiconCategory =
  | 'style'
  | 'timeline'
  | 'budget'
  | 'quantity'
  | 'quality'
  | 'hinglish';

export interface LexiconTerm {
  id: string;
  term: string;
  category: LexiconCategory;
  reason: string;
  enabled: boolean;
  isCustom?: boolean;
}

export type QuestionImpact =
  | 'Scope & Timeline'
  | 'Scope & Features'
  | 'Content & Dependencies'
  | 'Visual Direction'
  | 'Budget'
  | 'Sign-off & Revisions'
  | 'Technical & Hosting';

export interface ClientQuestion {
  id: string;
  priority: number;
  text: string;
  /** Example options appear ONLY in the Client Questions panel, never in the draft brief. */
  exampleOptions?: string;
  category: FindingCategory;
  impact: QuestionImpact;
  enabled: boolean;
}

export type QuestionTone = 'whatsapp' | 'email';

export interface DraftBriefFields {
  deliverableOverview: string;
  pagesScope: string;
  features: string;
  contentOwnership: string;
  deadline: string;
  budget: string;
  revisions: string;
  hostingConstraints: string;
  definitionOfDone: string;
}

export type FreelancerFormat = 'solo' | 'startup';

export interface TeamBriefFields {
  projectLead: string;
  stakeholdersApprovers: string;
  qaAndHandoffOwner: string;
  milestoneCheckpoints: string;
}

export function createEmptyTeamBriefFields(): TeamBriefFields {
  return {
    projectLead: TO_BE_CONFIRMED,
    stakeholdersApprovers: TO_BE_CONFIRMED,
    qaAndHandoffOwner: TO_BE_CONFIRMED,
    milestoneCheckpoints: TO_BE_CONFIRMED,
  };
}

export interface ChecklistItem {
  id: string;
  fieldKey?: keyof DraftBriefFields;
  label: string;
  value: string;
  isConfirmed: boolean;
  keyFocus: boolean;
  checked: boolean;
  isCustom?: boolean;
}

export interface IntegrityStats {
  verifiedQuoteCount: number;
  totalQuotedFindings: number;
  blockedCount: number;
  verifiedPercent: number;
  assumptionCount: number;
  allQuotesValid: boolean;
}

export interface AnalysisResult {
  originalText: string;
  projectType: ProjectType;
  findings: Finding[];
  blockedCount: number;
  integrity: IntegrityStats;
  lowMatchWarning: string | null;
  unsupportedScriptDetected: boolean;
  questions: ClientQuestion[];
  brief: DraftBriefFields;
  checklist: ChecklistItem[];
}

export interface TextSegment {
  text: string;
  startIndex: number;
  endIndex: number;
  finding?: Finding;
}

export const TO_BE_CONFIRMED = 'To be confirmed';

export const DRAFT_NOTICE =
  'Working draft for your review — not a legal agreement. Verify with your client before relying on it.';

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  website: 'Website',
  mobile_app: 'Mobile App',
  design_branding: 'Design / Branding',
  content_copy: 'Content / Copywriting',
  general: 'General',
};

import {
  ChecklistItem,
  ClientQuestion,
  DRAFT_NOTICE,
  DraftBriefFields,
  FreelancerFormat,
  PROJECT_TYPE_LABELS,
  ProjectType,
  QuestionTone,
  TeamBriefFields,
  TO_BE_CONFIRMED,
} from './types';

export const BRIEF_FIELD_META: Array<{
  key: keyof DraftBriefFields;
  label: string;
  helper: string;
}> = [
  {
    key: 'deliverableOverview',
    label: 'Deliverable / Overview',
    helper: 'What is confirmed to be built or produced.',
  },
  {
    key: 'pagesScope',
    label: 'Pages / Scope',
    helper: 'Confirmed page list, screen count, or scope boundaries.',
  },
  {
    key: 'features',
    label: 'Features',
    helper: 'Confirmed visitor actions, forms, or integrations.',
  },
  {
    key: 'contentOwnership',
    label: 'Content & Asset Ownership',
    helper: 'Who supplies copy, images, brand files, and logins.',
  },
  {
    key: 'deadline',
    label: 'Deadline',
    helper: 'Confirmed target launch date or milestone duration.',
  },
  {
    key: 'budget',
    label: 'Budget',
    helper: 'Confirmed numeric budget or price band.',
  },
  {
    key: 'revisions',
    label: 'Number of Revisions',
    helper: 'Confirmed included feedback rounds.',
  },
  {
    key: 'hostingConstraints',
    label: 'Hosting / Constraints',
    helper: 'Confirmed platform, domain, hosting, or tech constraints.',
  },
  {
    key: 'definitionOfDone',
    label: 'Definition of Done',
    helper: 'Confirmed sign-off criteria and launch handover.',
  },
];

export const TEAM_FIELD_META: Array<{
  key: keyof TeamBriefFields;
  label: string;
  helper: string;
}> = [
  {
    key: 'projectLead',
    label: 'Project Lead / Delivery Owner',
    helper: 'Internal point person responsible for execution and client updates.',
  },
  {
    key: 'stakeholdersApprovers',
    label: 'Client Stakeholders & Final Approver',
    helper: 'Who signs off on design, copy, and launch milestones.',
  },
  {
    key: 'qaAndHandoffOwner',
    label: 'QA & Launch Handoff Owner',
    helper: 'Team member owning cross-device QA, deployment, and credential handover.',
  },
  {
    key: 'milestoneCheckpoints',
    label: 'Team Milestone Checkpoints',
    helper: 'Agreed internal review dates (e.g., Wireframe -> Build -> QA -> Launch).',
  },
];

export function formatDraftBriefText(
  brief: DraftBriefFields,
  projectType: ProjectType,
  format: 'md' | 'txt' = 'md',
  freelancerFormat: FreelancerFormat = 'solo',
  teamFields?: TeamBriefFields
): string {
  const formatTag =
    freelancerFormat === 'startup' ? 'Team Brief Format' : 'Standard Brief';
  const heading =
    format === 'md'
      ? `# Draft Project Brief — ${formatTag} (${PROJECT_TYPE_LABELS[projectType]})`
      : `DRAFT PROJECT BRIEF — ${formatTag.toUpperCase()} (${PROJECT_TYPE_LABELS[projectType]})`;

  const notice = format === 'md' ? `> ${DRAFT_NOTICE}` : `NOTE: ${DRAFT_NOTICE}`;

  const rows = BRIEF_FIELD_META.map(({ key, label }) => {
    const val = brief[key]?.trim() || TO_BE_CONFIRMED;
    return format === 'md' ? `- **${label}:** ${val}` : `${label}: ${val}`;
  });

  const sections = [heading, '', notice, '', ...rows];

  if (freelancerFormat === 'startup' && teamFields) {
    const teamHeading =
      format === 'md' ? '\n## Team Coordination (Small Startup)' : '\nTEAM COORDINATION (SMALL STARTUP)';
    const teamRows = TEAM_FIELD_META.map(({ key, label }) => {
      const val = teamFields[key]?.trim() || TO_BE_CONFIRMED;
      return format === 'md' ? `- **${label}:** ${val}` : `${label}: ${val}`;
    });
    sections.push(teamHeading, '', ...teamRows);
  }

  return sections.join('\n');
}

export function formatChecklistText(
  checklist: ChecklistItem[],
  format: 'md' | 'txt' = 'md'
): string {
  const heading = format === 'md' ? '## Alignment & Deliverables Checklist' : 'ALIGNMENT & DELIVERABLES CHECKLIST';

  const lines = checklist.map((item) => {
    const box = item.checked ? '[x]' : '[ ]';
    const focus = item.keyFocus ? ' (Key Sign-Off Item)' : '';
    const val = item.value?.trim() || TO_BE_CONFIRMED;
    return format === 'md'
      ? `- ${box} **${item.label}**${focus}: ${val}`
      : `${box} ${item.label}${focus}: ${val}`;
  });

  return [heading, '', ...lines].join('\n');
}

export function formatClientQuestionsText(
  questions: ClientQuestion[],
  tone: QuestionTone,
  format: 'md' | 'txt' = 'txt'
): string {
  const active = questions.filter((q) => q.enabled);
  if (active.length === 0) {
    return 'No client questions currently selected.';
  }

  const numbered = active.map((q, idx) => {
    const opt = q.exampleOptions ? `\n   (${q.exampleOptions})` : '';
    return `${idx + 1}. ${q.text}${opt}`;
  });

  if (tone === 'whatsapp') {
    const intro =
      'Hi! Thanks for sharing the request. Before I put together an accurate quote and timeline, could you help confirm a few quick details?';
    const outro = 'Once these are clear, I can lock in the exact scope, timeline, and cost.';
    if (format === 'md') {
      return ['## Client Questions (WhatsApp / Chat)', '', intro, '', ...numbered, '', outro].join('\n');
    }
    return [intro, '', ...numbered, '', outro].join('\n');
  }

  const emailHeader =
    format === 'md'
      ? '## Client Questions (Email)\n\nSubject: Quick questions to finalize your project brief'
      : 'Subject: Quick questions to finalize your project brief';
  const emailBody =
    'Hi,\n\nThank you for reaching out about your project. To make sure we align on the exact deliverables, timeline, and budget before starting, could you please clarify the following points?';
  const emailOutro =
    'Once we have these confirmed, I will share an updated brief and final estimate for your review.\n\nBest regards,';

  return [emailHeader, '', emailBody, '', ...numbered, '', emailOutro].join('\n');
}

export function formatFullPackage(
  brief: DraftBriefFields,
  checklist: ChecklistItem[],
  questions: ClientQuestion[],
  tone: QuestionTone,
  projectType: ProjectType,
  format: 'md' | 'txt' = 'md',
  freelancerFormat: FreelancerFormat = 'solo',
  teamFields?: TeamBriefFields
): string {
  const divider = format === 'md' ? '\n\n---\n\n' : '\n\n========================================\n\n';
  return [
    formatDraftBriefText(brief, projectType, format, freelancerFormat, teamFields),
    formatChecklistText(checklist, format),
    formatClientQuestionsText(questions, tone, format),
  ].join(divider);
}

import { ClientRequirements, formatClientCompleteBrief } from '../engine/clientBrief';
import { BRIEF_FIELD_META, formatClientQuestionsText, TEAM_FIELD_META } from '../engine/export';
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
} from '../engine/types';

interface PrintSheetProps {
  mode: 'client' | 'freelancer';
  clientRequirements?: ClientRequirements;
  hasAnalyzed: boolean;
  projectType: ProjectType;
  freelancerFormat: FreelancerFormat;
  brief: DraftBriefFields;
  teamFields: TeamBriefFields;
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
  tone: QuestionTone;
}

export function PrintSheet({
  mode,
  clientRequirements,
  hasAnalyzed,
  projectType,
  freelancerFormat,
  brief,
  teamFields,
  checklist,
  questions,
  tone,
}: PrintSheetProps) {
  if (mode === 'client' && clientRequirements) {
    return (
      <div className="hidden print-only print-container p-6 text-[#0F2138]">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
          {formatClientCompleteBrief(clientRequirements, 'txt')}
        </pre>
      </div>
    );
  }

  if (!hasAnalyzed) return null;

  return (
    <div className="hidden print-only print-container p-6 text-[#0F2138]">
      <h1 className="font-display text-2xl font-semibold">
        BriefReady — {freelancerFormat === 'startup' ? 'Team Brief' : 'Standard Brief'} (
        {PROJECT_TYPE_LABELS[projectType]})
      </h1>
      <p className="mt-2 border border-[#0F2138]/20 p-2.5 text-xs">{DRAFT_NOTICE}</p>

      <h2 className="mt-6 font-display text-lg font-medium">Draft Brief</h2>
      <dl className="mt-2 space-y-1.5 text-sm">
        {BRIEF_FIELD_META.map(({ key, label }) => (
          <div key={key}>
            <dt className="inline font-semibold">{label}: </dt>
            <dd className="inline">{brief[key] || TO_BE_CONFIRMED}</dd>
          </div>
        ))}
      </dl>

      {freelancerFormat === 'startup' && (
        <>
          <h2 className="mt-6 font-display text-lg font-medium">
            Team Coordination (Small Startup)
          </h2>
          <dl className="mt-2 space-y-1.5 text-sm">
            {TEAM_FIELD_META.map(({ key, label }) => (
              <div key={key}>
                <dt className="inline font-semibold">{label}: </dt>
                <dd className="inline">{teamFields[key] || TO_BE_CONFIRMED}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <h2 className="mt-6 font-display text-lg font-medium">
        Deliverables &amp; Alignment Checklist
      </h2>
      <ul className="mt-2 space-y-1 text-sm">
        {checklist.map((item) => (
          <li key={item.id}>
            [{item.checked ? 'x' : ' '}] <strong>{item.label}</strong>:{' '}
            {item.value || TO_BE_CONFIRMED}
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-display text-lg font-medium">Client Questions</h2>
      <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed">
        {formatClientQuestionsText(questions, tone, 'txt')}
      </pre>
    </div>
  );
}

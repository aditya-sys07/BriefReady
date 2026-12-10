import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import {
  formatChecklistText,
  formatClientQuestionsText,
  formatDraftBriefText,
  formatFullPackage,
} from '../engine/export';
import {
  ChecklistItem,
  ClientQuestion,
  DRAFT_NOTICE,
  DraftBriefFields,
  Finding,
  FindingCategory,
  FindingStatus,
  FreelancerFormat,
  IntegrityStats,
  ProjectType,
  QuestionTone,
  TeamBriefFields,
} from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { ClientQuestionsTab } from './ClientQuestionsTab';
import { DraftBriefTab } from './DraftBriefTab';
import { FindingsTab } from './FindingsTab';
import { StatusPill } from './StatusPill';

export type WorkspaceTab = 'findings' | 'brief' | 'questions';

interface ReviewPaneProps {
  hasAnalyzed: boolean;
  projectType: ProjectType;
  freelancerFormat: FreelancerFormat;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  findings: Finding[];
  integrity: IntegrityStats;
  lowMatchWarning: string | null;
  activeFindingId: string | null;
  onSelectFinding: (id: string) => void;
  onUpdateFinding: (id: string, patch: Partial<Finding>) => void;
  onReclassifyFinding: (id: string, nextStatus: FindingStatus) => void;
  onDismissFinding: (id: string) => void;
  onRestoreFinding: (id: string) => void;
  onDeleteFinding: (id: string) => void;
  onResolveMissing: (id: string, confirmedDetail: string) => void;
  onAddManualFinding: (item: {
    status: 'confirmed' | 'unclear';
    category: FindingCategory;
    label: string;
    detail: string;
  }) => void;
  brief: DraftBriefFields;
  onEditBriefField: (key: keyof DraftBriefFields, value: string) => void;
  teamFields: TeamBriefFields;
  onEditTeamField: (key: keyof TeamBriefFields, value: string) => void;
  checklist: ChecklistItem[];
  onToggleChecklistItem: (id: string) => void;
  onEditChecklistItem: (id: string, value: string) => void;
  onAddChecklistItem: (label: string, value: string) => void;
  onDeleteChecklistItem: (id: string) => void;
  questions: ClientQuestion[];
  tone: QuestionTone;
  onToneChange: (tone: QuestionTone) => void;
  onToggleQuestion: (id: string) => void;
  onEditQuestion: (id: string, text: string) => void;
  onLoadWorkedExample: () => void;
}

type CopyTarget = 'brief' | 'checklist' | 'questions' | 'full' | null;

export function ReviewPane({
  hasAnalyzed,
  projectType,
  freelancerFormat,
  activeTab,
  onTabChange,
  findings,
  integrity,
  lowMatchWarning,
  activeFindingId,
  onSelectFinding,
  onUpdateFinding,
  onReclassifyFinding,
  onDismissFinding,
  onRestoreFinding,
  onDeleteFinding,
  onResolveMissing,
  onAddManualFinding,
  brief,
  onEditBriefField,
  teamFields,
  onEditTeamField,
  checklist,
  onToggleChecklistItem,
  onEditChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
  questions,
  tone,
  onToneChange,
  onToggleQuestion,
  onEditQuestion,
  onLoadWorkedExample,
}: ReviewPaneProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [copiedKey, setCopiedKey] = useState<CopyTarget>(null);

  const activeFindings = findings.filter((f) => !f.dismissed);
  const confirmedCount = activeFindings.filter((f) => f.status === 'confirmed').length;
  const unclearCount = activeFindings.filter((f) => f.status === 'unclear').length;
  const missingCount = activeFindings.filter((f) => f.status === 'missing').length;

  const handleCopy = async (target: Exclude<CopyTarget, null>) => {
    let text = '';
    if (target === 'brief') {
      text = formatDraftBriefText(brief, projectType, 'txt', freelancerFormat, teamFields);
    } else if (target === 'checklist') {
      text = formatChecklistText(checklist, 'txt');
    } else if (target === 'questions') {
      text = formatClientQuestionsText(questions, tone, 'txt');
    } else {
      text = formatFullPackage(
        brief,
        checklist,
        questions,
        tone,
        projectType,
        'txt',
        freelancerFormat,
        teamFields
      );
    }
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(target);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === target ? null : prev));
      }, 2200);
    }
  };

  const handleDownload = (ext: 'md' | 'txt') => {
    const content = formatFullPackage(
      brief,
      checklist,
      questions,
      tone,
      projectType,
      ext,
      freelancerFormat,
      teamFields
    );
    const mime =
      ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    downloadTextFile(`briefready-${freelancerFormat}-${projectType}.${ext}`, content, mime);
  };

  return (
    <motion.section
      aria-labelledby="review-pane-heading"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="no-print flex flex-col rounded-[24px] border border-[#0F2138]/10 bg-white p-5 shadow-[0_8px_30px_-20px_rgba(15,33,56,0.12)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="review-pane-heading"
          className="font-display text-xl font-medium text-[#0F2138] sm:text-2xl"
        >
          {t.reviewHeading}
        </h2>
        {hasAnalyzed && (
          <motion.span
            key={`${integrity.verifiedPercent}-${integrity.assumptionCount}`}
            data-testid="integrity-indicator"
            initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] tabular-nums"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {integrity.verifiedPercent}% Quotes Verified · {integrity.assumptionCount}{' '}
              Assumptions
            </span>
          </motion.span>
        )}
      </div>

      {/* Persistent legal/working draft notice */}
      <div className="mt-4 rounded-[14px] bg-[#EBF2FA]/75 px-4 py-2.5 text-xs leading-relaxed text-[#0F2138]">
        {DRAFT_NOTICE}
      </div>

      <AnimatePresence mode="wait">
        {!hasAnalyzed ? (
          <motion.div
            key="empty-state"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.28 }}
            className="mt-6 flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-[#0F2138]/15 bg-[#F9F8F6] px-6 py-14 text-center"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF2EC] text-[#0F766E]"
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
            </motion.div>
            <h3 className="mt-4 font-display text-lg font-medium text-[#0F2138]">
              {t.reviewEmptyTitle}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4A5A6E]">
              Paste a client request on the left and click{' '}
              <strong className="font-medium text-[#0F2138]">{t.sourceGetBriefBtn}</strong>.
              Every quote is slice-verified against the source, and unresolved fields stay
              &ldquo;To be confirmed&rdquo;.
            </p>
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={onLoadWorkedExample}
              className="mt-5 rounded-full border border-[#0F2138]/15 bg-white px-5 py-2.5 text-xs font-medium text-[#0F2138] hover:border-[#0F2138]/30 hover:bg-[#FCF0E8]/50 transition-colors cursor-pointer"
            >
              Try &ldquo;Build a modern website quickly.&rdquo;
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="analyzed-state"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Live status summary bar */}
            <div
              data-testid="summary-counts"
              className="mt-4 flex flex-wrap items-center gap-2.5 border-b border-[#0F2138]/8 pb-4"
            >
              <StatusPill status="confirmed" label={`Confirmed (${confirmedCount})`} />
              <StatusPill status="unclear" label={`Unclear (${unclearCount})`} />
              <StatusPill status="missing" label={`Missing (${missingCount})`} />
              {integrity.blockedCount > 0 && (
                <span className="text-xs text-[#4A5A6E] tabular-nums">
                  · {integrity.blockedCount} unverified quote(s) blocked
                </span>
              )}
            </div>

            {/* Low-match / unsupported script honest warning */}
            {lowMatchWarning && (
              <motion.div
                role="status"
                data-testid="low-match-warning"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-start gap-3 rounded-[16px] border border-[#C84B1D]/25 bg-[#FCF0E8] px-4 py-3 text-xs leading-relaxed text-[#0F2138]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C84B1D]"
                  aria-hidden="true"
                />
                <span>{lowMatchWarning}</span>
              </motion.div>
            )}

            {/* 3-Tab navigation with spring sliding indicator */}
            <div
              role="tablist"
              aria-label="Workspace output views"
              className="mt-5 flex flex-wrap gap-1.5 rounded-[16px] bg-[#F9F8F6] p-1.5"
            >
              {(
                [
                  { id: 'findings', label: t.reviewTabFindings },
                  { id: 'brief', label: t.reviewTabBrief },
                  { id: 'questions', label: t.reviewTabQuestions },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => onTabChange(tab.id)}
                    className={`relative flex-1 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap sm:text-sm ${
                      selected
                        ? 'text-[#0F2138]'
                        : 'text-[#4A5A6E] hover:text-[#0F2138]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="review-tab-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel with cross-fade slide */}
            <div
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="mt-5 flex-1"
            >
              <AnimatePresence mode="wait">
                {activeTab === 'findings' && (
                  <motion.div
                    key="tab-findings"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <FindingsTab
                      findings={findings}
                      activeFindingId={activeFindingId}
                      onSelectFinding={onSelectFinding}
                      onUpdateFinding={onUpdateFinding}
                      onReclassifyFinding={onReclassifyFinding}
                      onDismissFinding={onDismissFinding}
                      onRestoreFinding={onRestoreFinding}
                      onDeleteFinding={onDeleteFinding}
                      onResolveMissing={onResolveMissing}
                      onAddManualFinding={onAddManualFinding}
                    />
                  </motion.div>
                )}

                {activeTab === 'brief' && (
                  <motion.div
                    key="tab-brief"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <DraftBriefTab
                      freelancerFormat={freelancerFormat}
                      brief={brief}
                      onEditBriefField={onEditBriefField}
                      teamFields={teamFields}
                      onEditTeamField={onEditTeamField}
                      checklist={checklist}
                      onToggleChecklistItem={onToggleChecklistItem}
                      onEditChecklistItem={onEditChecklistItem}
                      onAddChecklistItem={onAddChecklistItem}
                      onDeleteChecklistItem={onDeleteChecklistItem}
                    />
                  </motion.div>
                )}

                {activeTab === 'questions' && (
                  <motion.div
                    key="tab-questions"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ClientQuestionsTab
                      questions={questions}
                      tone={tone}
                      onToneChange={onToneChange}
                      onToggleQuestion={onToggleQuestion}
                      onEditQuestion={onEditQuestion}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Copy, Download & Print action bar */}
            <div className="mt-6 border-t border-[#0F2138]/10 pt-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => handleCopy('brief')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'brief' ? (
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#4A5A6E]" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'brief' ? 'Copied!' : t.reviewCopyBrief}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => handleCopy('checklist')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'checklist' ? (
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#4A5A6E]" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'checklist' ? 'Copied!' : t.reviewCopyChecklist}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => handleCopy('questions')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'questions' ? (
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#4A5A6E]" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'questions' ? 'Copied!' : t.reviewCopyQuestions}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => handleCopy('full')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2138] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E334D] cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'full' ? (
                    <Check className="h-3.5 w-3.5 text-[#EAF2EC]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'full' ? 'Copied!' : t.reviewCopyFull}
                  </span>
                </motion.button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => handleDownload('md')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F9F8F6] px-3.5 py-1.5 font-medium text-[#0F2138] hover:bg-[#EAF2EC] cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>Download .md</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => handleDownload('txt')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F9F8F6] px-3.5 py-1.5 font-medium text-[#0F2138] hover:bg-[#EAF2EC] cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>Download .txt</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F9F8F6] px-3.5 py-1.5 font-medium text-[#0F2138] hover:bg-[#EBF2FA] cursor-pointer whitespace-nowrap"
                >
                  <Printer className="h-3.5 w-3.5 text-[#4A5A6E]" aria-hidden="true" />
                  <span>Print</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

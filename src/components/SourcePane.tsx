import { BookOpen, Edit3, Eye, Lock, RotateCcw, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';
import { buildHighlightedSegments } from '../engine/analyzer';
import { SAMPLE_REQUESTS, SampleRequest } from '../engine/samples';
import { Finding, PROJECT_TYPE_LABELS, ProjectType } from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';

export const MAX_REQUEST_CHARS = 5000;

interface SourcePaneProps {
  projectType: ProjectType;
  onProjectTypeChange: (pt: ProjectType) => void;
  rawText: string;
  onRawTextChange: (val: string) => void;
  hasAnalyzed: boolean;
  isEditingRaw: boolean;
  onToggleEditRaw: (editing: boolean) => void;
  findings: Finding[];
  activeFindingId: string | null;
  onSelectHighlight: (findingId: string) => void;
  onAnalyze: () => void;
  onClearWorkspace: () => void;
  onSelectSample: (sample: SampleRequest) => void;
  onOpenLexicon: () => void;
  enabledLexiconCount: number;
  inputError: string | null;
  rememberLocal: boolean;
  onToggleRememberLocal: (enabled: boolean) => void;
  onClearLocalAndWorkspace: () => void;
}

const PROJECT_TYPES: ProjectType[] = [
  'website',
  'mobile_app',
  'design_branding',
  'content_copy',
  'general',
];

export function SourcePane({
  projectType,
  onProjectTypeChange,
  rawText,
  onRawTextChange,
  hasAnalyzed,
  isEditingRaw,
  onToggleEditRaw,
  findings,
  activeFindingId,
  onSelectHighlight,
  onAnalyze,
  onClearWorkspace,
  onSelectSample,
  onOpenLexicon,
  enabledLexiconCount,
  inputError,
  rememberLocal,
  onToggleRememberLocal,
  onClearLocalAndWorkspace,
}: SourcePaneProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const highlightRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const segments = useMemo(() => {
    if (!hasAnalyzed) return [];
    return buildHighlightedSegments(rawText, findings);
  }, [hasAnalyzed, rawText, findings]);

  // Linked highlighting: scroll to and spotlight the quote when a finding is clicked on the right
  useEffect(() => {
    if (!activeFindingId || isEditingRaw || !hasAnalyzed) return;
    const el = highlightRefs.current[activeFindingId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeFindingId, isEditingRaw, hasAnalyzed]);

  const showHighlightsView = hasAnalyzed && !isEditingRaw;

  return (
    <motion.section
      aria-labelledby="source-pane-heading"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="no-print flex flex-col rounded-[24px] border border-[#0F2138]/10 bg-white p-5 shadow-[0_8px_30px_-20px_rgba(15,33,56,0.12)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="source-pane-heading"
          className="font-display text-xl font-medium text-[#0F2138] sm:text-2xl"
        >
          {t.sourceHeading}
        </h2>
        <motion.button
          type="button"
          onClick={onOpenLexicon}
          whileHover={prefersReducedMotion ? undefined : { y: -1 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/12 bg-[#F9F8F6] px-3.5 py-1.5 text-xs font-medium text-[#0F2138] transition-colors hover:bg-[#FCF0E8] hover:border-[#C84B1D]/30 cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#C84B1D]" aria-hidden="true" />
          <span>
            {t.navLexicon} ({enabledLexiconCount})
          </span>
        </motion.button>
      </div>

      {/* Project type selector with sliding spring pill */}
      <div className="mt-5">
        <span
          id="project-type-label"
          className="block text-xs font-medium text-[#4A5A6E] mb-2"
        >
          {t.clientProjectType}
        </span>
        <div
          role="group"
          aria-labelledby="project-type-label"
          className="flex flex-wrap gap-1.5 rounded-[16px] bg-[#F9F8F6] p-1.5"
        >
          {PROJECT_TYPES.map((pt) => {
            const active = projectType === pt;
            return (
              <button
                key={pt}
                type="button"
                aria-pressed={active}
                onClick={() => onProjectTypeChange(pt)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-white'
                    : 'text-[#4A5A6E] hover:bg-white hover:text-[#0F2138]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="source-project-type"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#0F2138] shadow-xs"
                  />
                )}
                <span className="relative z-10">{PROJECT_TYPE_LABELS[pt]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sample chips */}
      <div className="mt-5">
        <span className="block text-xs font-medium text-[#4A5A6E] mb-2">
          {t.sourceSampleLabel}
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_REQUESTS.map((sample) => (
            <motion.button
              key={sample.id}
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -1.5, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => onSelectSample(sample)}
              className="rounded-full border border-[#0F2138]/12 bg-[#F9F8F6] px-3.5 py-1.5 text-xs font-medium text-[#0F2138] transition-colors hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/60 cursor-pointer"
              title={sample.text}
            >
              {sample.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Raw textarea OR Verbatim Highlighted Source */}
      <div className="mt-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label
            htmlFor="client-request-textarea"
            className="text-xs font-medium text-[#4A5A6E]"
          >
            {showHighlightsView
              ? 'Original message (click highlight to focus)'
              : 'Client message (WhatsApp, email, or DM)'}
          </label>
          <div className="flex items-center gap-3 shrink-0">
            {hasAnalyzed && (
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={() => onToggleEditRaw(!isEditingRaw)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] hover:text-[#0F2138] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {showHighlightsView ? (
                  <>
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit raw text</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View highlights</span>
                  </>
                )}
              </motion.button>
            )}
            <span className="font-mono text-xs tabular-nums text-[#4A5A6E] whitespace-nowrap shrink-0">
              {rawText.length.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()}
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {showHighlightsView ? (
            <motion.div
              key="highlighted-source"
              data-testid="highlighted-source"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="allow-select min-h-[220px] max-h-[420px] overflow-y-auto rounded-[18px] border border-[#0F2138]/12 bg-[#F9F8F6] p-4 text-[15px] leading-relaxed text-[#0F2138] whitespace-pre-wrap break-words"
            >
              {segments.map((seg, idx) => {
                if (!seg.finding) {
                  return <span key={`plain-${idx}`}>{seg.text}</span>;
                }
                const f = seg.finding;
                const isSelected = activeFindingId === f.id;
                const isConfirmed = f.status === 'confirmed';
                return (
                  <button
                    key={f.id}
                    ref={(node) => {
                      highlightRefs.current[f.id] = node;
                    }}
                    type="button"
                    onClick={() => onSelectHighlight(f.id)}
                    aria-label={`${isConfirmed ? 'Confirmed' : 'Unclear'} quote: ${seg.text}. Click to inspect finding.`}
                    className={`inline rounded-sm px-0.5 py-0.5 text-left font-medium transition-all cursor-pointer ${
                      isConfirmed
                        ? 'bg-[#EAF2EC] text-[#0F766E] hover:bg-[#D5E9DC]'
                        : 'bg-[#FCF0E8] text-[#C84B1D] hover:bg-[#F9DEC9]'
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#0F2138] ring-offset-1 shadow-xs'
                        : 'underline decoration-current/35 underline-offset-2'
                    }`}
                  >
                    {seg.text}
                  </button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="raw-textarea"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              <textarea
                id="client-request-textarea"
                value={rawText}
                onChange={(e) => onRawTextChange(e.target.value.slice(0, MAX_REQUEST_CHARS))}
                maxLength={MAX_REQUEST_CHARS}
                rows={8}
                placeholder='Paste a client message here — for example: "Build a modern website quickly."'
                className="min-h-[220px] w-full resize-y rounded-[18px] border border-[#0F2138]/15 bg-[#F9F8F6] p-4 text-[15px] leading-relaxed text-[#0F2138] placeholder:text-[#4A5A6E]/70 focus:border-[#C84B1D] focus:bg-white transition-colors"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {showHighlightsView && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A5A6E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0F766E]/25 border border-[#0F766E]/50" />
              Confirmed quote
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#C84B1D]/20 border border-[#C84B1D]/50" />
              Unclear / vague wording
            </span>
          </div>
        )}

        {inputError && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2.5 rounded-[12px] bg-[#FCF0E8] px-3.5 py-2 text-xs font-medium text-[#C84B1D]"
          >
            {inputError}
          </motion.p>
        )}

        {/* Primary CTA & Clear Workspace */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={onAnalyze}
            className="br-cta-shimmer relative overflow-hidden rounded-full bg-[#C84B1D] px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#AE3E15] cursor-pointer whitespace-nowrap"
          >
            <span className="relative z-10">{t.sourceGetBriefBtn}</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={onClearWorkspace}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-4 py-3 text-sm font-medium text-[#4A5A6E] transition-colors hover:border-[#0F2138]/30 hover:text-[#0F2138] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.sourceClearBtn}</span>
          </motion.button>
        </div>
      </div>

      {/* Privacy & optional device storage toggle */}
      <div className="mt-6 border-t border-[#0F2138]/8 pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-[#4A5A6E]">
            <Lock className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
            <span>{t.sourcePrivacyNote}</span>
          </p>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2138] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberLocal}
              onChange={(e) => onToggleRememberLocal(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0F766E] cursor-pointer"
            />
            <span>Remember edits on this device</span>
          </label>
        </div>

        <AnimatePresence>
          {rememberLocal && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[#EAF2EC]/55 px-3.5 py-2.5 text-xs text-[#0F2138]"
            >
              <span>Saved locally in this browser only.</span>
              <button
                type="button"
                onClick={onClearLocalAndWorkspace}
                className="inline-flex items-center gap-1 font-medium text-[#C84B1D] hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Workspace &amp; Local Data</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

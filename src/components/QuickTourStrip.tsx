import {
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

export type QuickTourActionId =
  | 'paste_original'
  | 'extract_partial'
  | 'findings_quotes'
  | 'vague_lexicon'
  | 'brief_checklist'
  | 'questions_export';

interface QuickTourStep {
  id: QuickTourActionId;
  letter: string;
  title: string;
  desc: string;
}

const QUICK_TOUR_STEPS: QuickTourStep[] = [
  {
    id: 'paste_original',
    letter: 'a',
    title: 'Paste & original wording',
    desc: 'Load "Build a modern website quickly." and inspect verbatim highlights.',
  },
  {
    id: 'extract_partial',
    letter: 'b',
    title: 'Extract deliverables, dates, budget',
    desc: 'Load the 5-page clinic brief with ₹60,000 budget and 15 May 2026 deadline.',
  },
  {
    id: 'findings_quotes',
    letter: 'c',
    title: 'Confirmed / Unclear / Missing with cited quotes',
    desc: 'Open Findings to verify every quote against exact character offsets.',
  },
  {
    id: 'vague_lexicon',
    letter: 'd',
    title: 'Vague terms + editable lexicon',
    desc: 'Open the editable English & Hinglish vague-term lexicon drawer.',
  },
  {
    id: 'brief_checklist',
    letter: 'e',
    title: 'Confirmed-only brief + checklist',
    desc: 'Open Draft Brief where unresolved details stay "To be confirmed".',
  },
  {
    id: 'questions_export',
    letter: 'f',
    title: 'Prioritized client questions + copy/export',
    desc: 'Open ranked WhatsApp / Email questions ready to copy or download.',
  },
];

interface QuickTourStripProps {
  onRunStep: (stepId: QuickTourActionId) => void;
  honestyOpen: boolean;
  onToggleHonestyAudit: () => void;
  privacyNote: string;
}

export function QuickTourStrip({
  onRunStep,
  honestyOpen,
  onToggleHonestyAudit,
  privacyNote,
}: QuickTourStripProps) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  return (
    <div
      data-testid="quick-tour-strip"
      className="rounded-[20px] border border-[#0F2138]/10 bg-white px-4 py-3 shadow-[0_6px_22px_-18px_rgba(15,33,56,0.16)]"
    >
      {/* Compact top utility row: privacy assurance + Quick tour toggle + 1-click Honesty Audit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5A6E]">
          <Lock className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
          <span>{privacyNote}</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="quick-tour-toggle"
            aria-expanded={open}
            aria-controls="quick-tour-panel"
            onClick={() => setOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              open
                ? 'border-[#C84B1D]/40 bg-[#FCF0E8] text-[#C84B1D]'
                : 'border-[#0F2138]/15 bg-[#F9F8F6] text-[#0F2138] hover:border-[#C84B1D]/35 hover:bg-[#FCF0E8]/60'
            }`}
          >
            <Compass className="h-3.5 w-3.5 text-[#C84B1D]" aria-hidden="true" />
            <span>Quick tour</span>
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            data-testid="workspace-honesty-audit-btn"
            aria-expanded={honestyOpen}
            aria-controls="workspace-honesty-panel"
            onClick={onToggleHonestyAudit}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              honestyOpen
                ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                : 'border-[#0F766E]/30 bg-[#EAF2EC]/55 text-[#0F766E] hover:bg-[#EAF2EC]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Honesty Audit &amp; Self-Test</span>
          </button>
        </div>
      </div>

      {/* Collapsible 6-capability Judge Quick Tour */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="quick-tour-panel"
            data-testid="quick-tour-panel"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 border-t border-[#0F2138]/8 pt-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK_TOUR_STEPS.map((step) => (
                  <div
                    key={step.id}
                    className="flex items-start justify-between gap-3 rounded-[14px] border border-[#0F2138]/10 bg-[#F9F8F6] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F2138] leading-snug">
                        <span className="mr-1.5 font-mono text-[11px] text-[#C84B1D]">
                          {step.letter})
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#4A5A6E]">
                        {step.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid={`quick-tour-try-${step.id}`}
                      aria-label={`Try it: ${step.title}`}
                      onClick={() => onRunStep(step.id)}
                      className="shrink-0 rounded-full border border-[#0F766E]/30 bg-white px-3 py-1 text-[11px] font-medium text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#EAF2EC] cursor-pointer whitespace-nowrap"
                    >
                      Try it
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

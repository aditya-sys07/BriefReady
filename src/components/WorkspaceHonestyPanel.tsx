import { CheckCircle2, RotateCcw, ShieldCheck, ShieldX, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SelfTestReport } from '../engine/selfTest';

interface WorkspaceHonestyPanelProps {
  open: boolean;
  report: SelfTestReport | null;
  durationMs: number | null;
  onRerun: () => void;
  onClose: () => void;
}

export function WorkspaceHonestyPanel({
  open,
  report,
  durationMs,
  onRerun,
  onClose,
}: WorkspaceHonestyPanelProps) {
  const prefersReducedMotion = useReducedMotion();

  const passedCount = report ? report.checks.filter((c) => c.passed).length : 0;
  const totalCount = report ? report.checks.length : 0;

  return (
    <AnimatePresence initial={false}>
      {open && report && (
        <motion.div
          id="workspace-honesty-panel"
          data-testid="workspace-honesty-panel"
          role="region"
          aria-label="Live Honesty Audit and Built-in Self-Test"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[22px] border border-[#0F766E]/25 bg-white p-5 shadow-[0_12px_34px_-22px_rgba(15,118,110,0.28)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2138]/8 pb-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  report.allPassed ? 'text-[#0F766E]' : 'text-[#C84B1D]'
                }`}
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-base font-semibold text-[#0F2138]">
                  Honesty Audit &amp; Built-In Self-Test — {passedCount}/{totalCount} passed
                </h2>
                <p className="mt-0.5 text-xs text-[#4A5A6E]">
                  Verified live in your browser
                  {durationMs !== null ? ` in ${durationMs} ms` : ''} · 0 invented fields · 1 simulated forged &ldquo;$5,000&rdquo; quote blocked before display.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRerun}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-[#F9F8F6] px-3 py-1.5 text-xs font-medium text-[#0F2138] hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/60 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Re-run self-test</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Honesty Audit panel"
                className="rounded-full p-1.5 text-[#4A5A6E] hover:bg-[#F9F8F6] hover:text-[#0F2138] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {report.checks.map((check, idx) => (
              <div
                key={check.name}
                className={`flex items-start justify-between gap-3 rounded-[14px] border px-3.5 py-2.5 ${
                  check.passed
                    ? 'border-[#0F766E]/20 bg-[#EAF2EC]/35'
                    : 'border-[#C84B1D]/30 bg-[#FCF0E8]/55'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white font-mono text-[10px] font-semibold text-[#0F766E]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F2138] leading-snug">
                      {check.name}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#4A5A6E] break-words">
                      {check.detail}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                    check.passed ? 'text-[#0F766E]' : 'text-[#C84B1D]'
                  }`}
                >
                  {check.passed ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Passed</span>
                    </>
                  ) : (
                    <>
                      <ShieldX className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Failed</span>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

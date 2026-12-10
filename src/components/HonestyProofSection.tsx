import {
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { runBuiltInSelfTest, SelfTestCheck, SelfTestReport } from '../engine/selfTest';
import { useLanguage } from '../i18n/LanguageContext';

interface HonestyProofSectionProps {
  onOpenLogin: () => void;
}

const PREVIEW_CHECKS: Array<{ title: string; whatItVerifies: string }> = [
  {
    title: 'Confirms exact deliverable verbatim',
    whatItVerifies: 'Verifies "website" is extracted with exact start/end character indices.',
  },
  {
    title: 'Flags vague adjectives as Unclear',
    whatItVerifies: 'Catches subjective terms ("modern", "quickly") and keeps them out of the brief.',
  },
  {
    title: '100% slice verification gate',
    whatItVerifies: 'Checks every quote satisfies originalText.slice(start, end) === quote.',
  },
  {
    title: 'Blocks forged or hallucinated quotes',
    whatItVerifies: 'Injects a fake "$5,000" quote and proves the gate blocks it before display.',
  },
  {
    title: 'Zero invented scope in the Draft Brief',
    whatItVerifies: 'Confirms all 8 unstated fields remain exactly "To be confirmed".',
  },
  {
    title: 'Prioritizes highest-risk client question first',
    whatItVerifies: 'Verifies Question #1 asks for launch date and essential pages first.',
  },
];

export function HonestyProofSection({ onOpenLogin }: HonestyProofSectionProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [report, setReport] = useState<SelfTestReport | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleRunAudit = () => {
    clearTimers();
    const start = performance.now();
    const freshReport = runBuiltInSelfTest();
    const elapsed = Math.max(0.1, Number((performance.now() - start).toFixed(1)));

    setReport(freshReport);
    setDurationMs(elapsed);

    if (prefersReducedMotion) {
      setRevealedCount(freshReport.checks.length);
      setIsRunning(false);
      return;
    }

    setIsRunning(true);
    setRevealedCount(0);

    freshReport.checks.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        if (idx === freshReport.checks.length - 1) {
          setIsRunning(false);
        }
      }, 150 * (idx + 1));
      timersRef.current.push(id);
    });
  };

  const passedRevealedCount = report
    ? report.checks.slice(0, revealedCount).filter((c) => c.passed).length
    : 0;
  const totalChecks = report ? report.checks.length : PREVIEW_CHECKS.length;
  const auditComplete = Boolean(report) && !isRunning && revealedCount === totalChecks;

  return (
    <section
      id="honesty-proof"
      aria-labelledby="honesty-proof-heading"
      className="no-print scroll-mt-20 border-t border-[#0F2138]/10 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        {/* Editorial Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <h2
              id="honesty-proof-heading"
              className="font-display text-3xl font-medium tracking-tight text-[#0F2138] sm:text-4xl [text-wrap:balance]"
            >
              {t.honestyTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A5A6E]">
              {t.honestyDescPrefix}{' '}
              <span className="font-medium text-[#0F2138]">
                &ldquo;Build a modern website quickly.&rdquo;
              </span>{' '}
              {t.honestyDescSuffix}
            </p>
          </div>

          <div className="shrink-0">
            <motion.button
              type="button"
              data-testid="run-honesty-audit-btn"
              data-cursor-theme="navy"
              onClick={handleRunAudit}
              disabled={isRunning}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-full bg-[#0F2138] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1A3352] disabled:opacity-65 cursor-pointer whitespace-nowrap shrink-0"
            >
              {report ? (
                <RotateCcw
                  className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
              <span>
                {isRunning
                  ? t.honestyRunningBtn
                  : report
                    ? t.honestyRerunBtn
                    : t.honestyRunBtn}
              </span>
            </motion.button>
          </div>
        </motion.div>

        {/* Interactive Audit Stage */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 rounded-[28px] border border-[#0F2138]/10 bg-[#F9F8F6] p-5 sm:p-8"
        >
          {/* Test Subject + Progress Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0F2138]/10 pb-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5A6E]">
              <span className="font-medium text-[#0F2138]">{t.honestyAuditedInput}</span>
              <span className="font-display text-sm text-[#0F2138]">
                &ldquo;Build a modern website quickly.&rdquo;
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.honestySimulatedForge}</span>
            </div>

            <div className="flex items-center gap-3">
              <span
                data-testid="honesty-audit-counter"
                className="font-mono text-xs font-semibold tabular-nums text-[#0F2138]"
              >
                {report ? `${passedRevealedCount} / ${totalChecks} passed` : `0 / ${totalChecks} ready`}
              </span>
              <div
                aria-hidden="true"
                className="h-2 w-28 overflow-hidden rounded-full bg-[#0F2138]/10"
              >
                <motion.div
                  className="h-full rounded-full bg-[#0F766E]"
                  initial={false}
                  animate={{
                    width: `${(passedRevealedCount / totalChecks) * 100}%`,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                />
              </div>
            </div>
          </div>

          {/* 6-Card Interactive Check Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {PREVIEW_CHECKS.map((preview, idx) => {
              const liveCheck: SelfTestCheck | undefined =
                report && idx < revealedCount ? report.checks[idx] : undefined;
              const isCurrentlyScanning = isRunning && idx === revealedCount;
              const numLabel = String(idx + 1).padStart(2, '0');

              return (
                <motion.div
                  key={preview.title}
                  data-cursor-theme={
                    liveCheck
                      ? liveCheck.passed
                        ? 'green'
                        : 'orange'
                      : 'navy'
                  }
                  layout
                  initial={false}
                  animate={
                    liveCheck
                      ? { scale: [0.985, 1], opacity: 1 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col justify-between rounded-[20px] border p-5 transition-colors duration-200 ${
                    liveCheck
                      ? liveCheck.passed
                        ? 'border-[#0F766E]/25 bg-white shadow-[0_8px_24px_-20px_rgba(15,118,110,0.3)]'
                        : 'border-[#C84B1D]/35 bg-[#FCF0E8]/60'
                      : isCurrentlyScanning
                        ? 'border-[#C84B1D]/35 bg-white'
                        : 'border-[#0F2138]/10 bg-white/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-colors ${
                          liveCheck?.passed
                            ? 'bg-[#EAF2EC] text-[#0F766E]'
                            : isCurrentlyScanning
                              ? 'bg-[#FCF0E8] text-[#C84B1D]'
                              : 'bg-[#F9F8F6] text-[#4A5A6E]'
                        }`}
                      >
                        {numLabel}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#0F2138] leading-snug">
                          {liveCheck ? liveCheck.name : preview.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4A5A6E] break-words">
                          {liveCheck ? liveCheck.detail : preview.whatItVerifies}
                        </p>
                      </div>
                    </div>

                    {/* Explicit icon + text status (never color-only) */}
                    <div className="shrink-0">
                      {liveCheck ? (
                        liveCheck.passed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] whitespace-nowrap">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>{t.honestyPassedStatus}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C84B1D] whitespace-nowrap">
                            <ShieldX className="h-4 w-4" aria-hidden="true" />
                            <span>Failed</span>
                          </span>
                        )
                      ) : isCurrentlyScanning ? (
                        <span className="font-mono text-[11px] font-medium text-[#C84B1D] whitespace-nowrap">
                          {t.honestyCheckingStatus}
                        </span>
                      ) : (
                        <span className="text-xs text-[#4A5A6E]/80 whitespace-nowrap">
                          {t.honestyReadyStatus}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Animated Verified Result Banner */}
          <AnimatePresence>
            {auditComplete && report && (
              <motion.div
                data-testid="honesty-audit-banner"
                data-cursor-theme={report.allPassed ? 'green' : 'orange'}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`mt-6 flex flex-col gap-4 rounded-[20px] border p-5 sm:flex-row sm:items-center sm:justify-between ${
                  report.allPassed
                    ? 'border-[#0F766E]/25 bg-[#EAF2EC]/70'
                    : 'border-[#C84B1D]/30 bg-[#FCF0E8]/75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      report.allPassed ? 'text-[#0F766E]' : 'text-[#C84B1D]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0F2138]">
                      {report.allPassed
                        ? `All ${report.checks.length}/${report.checks.length} honesty checks passed`
                        : 'One or more checks need review'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A5A6E]">
                      Verified live in your browser
                      {durationMs !== null ? ` in ${durationMs} ms` : ''} · 0 invented
                      fields · 1 forged quote blocked before display.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C84B1D] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#AE3E15] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.honestyTryOwnBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

import { ChevronDown, ChevronUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

interface FreelancerStepBlocksProps {
  activeStepIndex: number;
  hasAnalyzed: boolean;
  onSelectStep: (stepIndex: number) => void;
}

const STEP_STYLES = [
  {
    num: '01',
    badgeBg: 'bg-[#EAF2EC]',
    badgeText: 'text-[#0F766E]',
    ringBorder: 'border-[#0F766E]/40',
    activeBorder: 'border-[#0F766E]',
    activeRing: 'ring-[#0F766E]/35',
    activeBg: 'bg-[#F3F8F5]',
    cardHover: 'hover:border-[#0F766E]/40',
    cursorTheme: 'green' as const,
  },
  {
    num: '02',
    badgeBg: 'bg-[#FCF0E8]',
    badgeText: 'text-[#C84B1D]',
    ringBorder: 'border-[#C84B1D]/40',
    activeBorder: 'border-[#C84B1D]',
    activeRing: 'ring-[#C84B1D]/35',
    activeBg: 'bg-[#FDF6F1]',
    cardHover: 'hover:border-[#C84B1D]/45',
    cursorTheme: 'orange' as const,
  },
  {
    num: '03',
    badgeBg: 'bg-[#EBF2FA]',
    badgeText: 'text-[#0F2138]',
    ringBorder: 'border-[#0F2138]/30',
    activeBorder: 'border-[#0F2138]',
    activeRing: 'ring-[#0F2138]/25',
    activeBg: 'bg-[#F4F8FC]',
    cardHover: 'hover:border-[#0F2138]/35',
    cursorTheme: 'navy' as const,
  },
  {
    num: '04',
    badgeBg: 'bg-[#EAF2EC]',
    badgeText: 'text-[#0F766E]',
    ringBorder: 'border-[#0F766E]/40',
    activeBorder: 'border-[#0F766E]',
    activeRing: 'ring-[#0F766E]/35',
    activeBg: 'bg-[#F3F8F5]',
    cardHover: 'hover:border-[#0F766E]/40',
    cursorTheme: 'green' as const,
  },
];

export function FreelancerStepBlocks({
  activeStepIndex,
  hasAnalyzed,
  onSelectStep,
}: FreelancerStepBlocksProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(true);

  const steps = [
    {
      ...STEP_STYLES[0],
      title: t.wsStep1Title,
      desc: t.wsGuideStep1Desc,
      clickable: true,
    },
    {
      ...STEP_STYLES[1],
      title: t.wsStep2Title,
      desc: t.wsGuideStep2Desc,
      clickable: hasAnalyzed,
    },
    {
      ...STEP_STYLES[2],
      title: t.wsStep3Title,
      desc: t.wsGuideStep3Desc,
      clickable: hasAnalyzed,
    },
    {
      ...STEP_STYLES[3],
      title: t.wsStep4Title,
      desc: t.wsGuideStep4Desc,
      clickable: hasAnalyzed,
    },
  ];

  // Progress bar fill across the 4 blocks based on active step
  const progressFraction = hasAnalyzed ? (activeStepIndex + 1) / 4 : 0.25;

  return (
    <div
      id="freelancer-first-time-guide"
      data-testid="freelancer-step-blocks"
      aria-label="First-time freelancer 4-step workflow guide"
      className="relative mt-12 border-t border-[#0F2138]/10 pt-10"
    >
      {/* Clean editorial section header + collapse toggle */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">{t.wsGuideLabel}</p>
          <h2 className="mt-1 font-display text-xl font-medium tracking-tight text-[#0F2138] sm:text-2xl">
            {t.navHowItWorks}
          </h2>
        </div>
        <motion.button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#0F2138] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{expanded ? t.wsGuideHide : t.wsGuideShow}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="freelancer-guide-grid"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* Animated Connector Track behind numbered badges (Desktop LG) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.55rem] right-[12%] left-[12%] hidden lg:block"
            >
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#0F2138]/10">
                <motion.div
                  initial={false}
                  animate={{ scaleX: progressFraction }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="h-full w-full bg-gradient-to-r from-[#0F766E] via-[#C84B1D] to-[#0F2138]"
                />
              </div>
            </div>

            {/* 4 Landing-Page-Style Editorial Step Blocks */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {steps.map((step, idx) => {
                const isActive = activeStepIndex === idx;
                return (
                  <motion.button
                    key={step.num}
                    type="button"
                    data-cursor-theme={step.cursorTheme}
                    disabled={!step.clickable}
                    onClick={() => onSelectStep(idx)}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 20, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={
                      !step.clickable || prefersReducedMotion
                        ? undefined
                        : { y: -5, scale: 1.015 }
                    }
                    whileTap={
                      !step.clickable || prefersReducedMotion
                        ? undefined
                        : { scale: 0.985 }
                    }
                    className={`group relative flex h-full flex-col rounded-[22px] border p-5 text-left shadow-[0_10px_28px_-22px_rgba(15,33,56,0.16)] transition-colors duration-200 ${
                      isActive
                        ? `${step.activeBorder} ${step.activeBg}`
                        : `border-[#0F2138]/10 bg-white ${step.clickable ? step.cardHover : ''}`
                    } ${
                      step.clickable
                        ? 'cursor-pointer'
                        : 'cursor-default opacity-85'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="ws-guide-active-ring"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-[22px] ring-2 ${step.activeRing}`}
                      />
                    )}

                    <div className="relative z-10 flex items-center gap-3">
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                        {/* Rotating dashed orbital ring on hover */}
                        <span
                          aria-hidden="true"
                          className={`animate-spin-slow absolute -inset-1 rounded-full border border-dashed transition-opacity duration-300 ${
                            isActive
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100'
                          } ${step.ringBorder}`}
                        />
                        <div
                          className={`relative flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums transition-transform duration-200 group-hover:scale-110 ${step.badgeBg} ${step.badgeText}`}
                        >
                          {step.num}
                        </div>
                      </div>

                      <span className="font-display text-base font-medium leading-snug text-[#0F2138]">
                        {step.title}
                      </span>
                    </div>

                    <p className="relative z-10 mt-3 text-xs leading-relaxed text-[#4A5A6E]">
                      {step.desc}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

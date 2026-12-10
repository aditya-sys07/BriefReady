import { ArrowRight, CheckCircle2, HelpCircle, ScanSearch, ShieldCheck } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { HeroMeshCanvas } from './HeroMeshCanvas';
import { LandingKineticMarquee } from './LandingKineticMarquee';
import { StatusPill } from './StatusPill';

interface HeroSectionProps {
  onOpenLogin: () => void;
}

interface DemoToken {
  text: string;
  kind?: 'confirmed' | 'unclear';
}

interface DemoScenario {
  id: string;
  shortLabel: string;
  tokens: DemoToken[];
  confirmedTitle: string;
  confirmedSub: string;
  unclearTitle: string;
  unclearSub: string;
  missingTitle: string;
  missingSub: string;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'vague',
    shortLabel: 'Vague DM',
    tokens: [
      { text: 'Build a ' },
      { text: 'modern', kind: 'unclear' },
      { text: ' ' },
      { text: 'website', kind: 'confirmed' },
      { text: ' ' },
      { text: 'quickly', kind: 'unclear' },
      { text: '.' },
    ],
    confirmedTitle: 'Deliverable category: “website”',
    confirmedSub: 'Exact quote verified · enters the draft brief',
    unclearTitle: '“modern” & “quickly”',
    unclearSub: 'No style references or launch date · kept out of brief',
    missingTitle: 'Pages, features, content owner, budget, revisions',
    missingSub: 'Marked “To be confirmed” · ranked into client questions',
  },
  {
    id: 'clinic',
    shortLabel: 'Clinic brief',
    tokens: [
      { text: 'Need a ' },
      { text: '5-page', kind: 'confirmed' },
      { text: ' ' },
      { text: 'dental website', kind: 'confirmed' },
      { text: ' by ' },
      { text: '25 May 2026', kind: 'confirmed' },
      { text: ' with a ' },
      { text: 'premium look', kind: 'unclear' },
      { text: '.' },
    ],
    confirmedTitle: '“5-page” · “dental website” · “25 May 2026”',
    confirmedSub: '3 verbatim spans locked into the confirmed brief',
    unclearTitle: '“premium look”',
    unclearSub: 'Subjective aesthetic phrase · flagged for reference links',
    missingTitle: 'Content owner, budget, revision count, definition of done',
    missingSub: 'Stay “To be confirmed” until the client replies',
  },
  {
    id: 'hinglish',
    shortLabel: 'Hinglish DM',
    tokens: [
      { text: 'Bhai ' },
      { text: 'mobile app', kind: 'confirmed' },
      { text: ' ' },
      { text: 'jaldi bana do', kind: 'unclear' },
      { text: ', budget ' },
      { text: '₹50,000', kind: 'confirmed' },
      { text: ', ' },
      { text: 'simple UI', kind: 'unclear' },
      { text: '.' },
    ],
    confirmedTitle: '“mobile app” · “₹50,000”',
    confirmedSub: 'Hinglish message parsed locally · exact spans verified',
    unclearTitle: '“jaldi bana do” & “simple UI”',
    unclearSub: 'Vague urgency & style · converted to clear questions',
    missingTitle: 'Screens list, backend/login, iOS vs Android, launch date',
    missingSub: 'Never guessed · highlighted before you quote',
  },
];

const DEMO_STEPS = [
  {
    id: 'raw',
    label: 'Step 1',
    caption: '1. Raw client DM arrives with hidden gaps.',
  },
  {
    id: 'tagged',
    label: 'Step 2',
    caption: '2. Honesty beam verifies exact quotes verbatim.',
  },
  {
    id: 'gaps',
    label: 'Step 3',
    caption: '3. Missing decisions stay "To be confirmed" — zero guesses.',
  },
] as const;

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Paste the raw message',
    desc: 'Drop in any WhatsApp DM, email, or Romanized Hinglish note. Pick the project type and run local analysis in one click.',
    badgeBg: 'bg-[#EAF2EC]',
    badgeText: 'text-[#0F766E]',
    cardHover: 'hover:border-[#0F766E]/35',
    cursorTheme: 'green' as const,
  },
  {
    num: '02',
    title: 'Review every verified quote',
    desc: 'Inspect Confirmed facts, Unclear adjectives, and Missing items with linked highlighting. Edit, dismiss, or resolve gaps inline.',
    badgeBg: 'bg-[#FCF0E8]',
    badgeText: 'text-[#C84B1D]',
    cardHover: 'hover:border-[#C84B1D]/35',
    cursorTheme: 'orange' as const,
  },
  {
    num: '03',
    title: 'Copy brief & client questions',
    desc: 'Export a clean brief, deliverables checklist, and WhatsApp or email questions — ready to confirm before quoting or building.',
    badgeBg: 'bg-[#EBF2FA]',
    badgeText: 'text-[#0F2138]',
    cardHover: 'hover:border-[#0F2138]/30',
    cursorTheme: 'navy' as const,
  },
] as const;

export function HeroSection({ onOpenLogin }: HeroSectionProps) {
  const { language, t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  const [scanCycleKey, setScanCycleKey] = useState(0);

  const heroLineOne = [t.heroLine1Word1, t.heroLine1Word2];
  const heroLineTwo = [t.heroLine2Word1, t.heroLine2Word2];
  const localizedWorkflowSteps = [
    { ...WORKFLOW_STEPS[0], title: t.howStep1Title, desc: t.howStep1Desc },
    { ...WORKFLOW_STEPS[1], title: t.howStep2Title, desc: t.howStep2Desc },
    { ...WORKFLOW_STEPS[2], title: t.howStep3Title, desc: t.howStep3Desc },
  ];

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // 3D tilt + specular sheen for the Live Honesty Preview stage
  const cardRotateX = useMotionValue(0);
  const cardRotateY = useMotionValue(0);
  const smoothRotateX = useSpring(cardRotateX, { stiffness: 220, damping: 22 });
  const smoothRotateY = useSpring(cardRotateY, { stiffness: 220, damping: 22 });
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);
  const smoothSheenX = useSpring(sheenX, { stiffness: 220, damping: 26 });
  const smoothSheenY = useSpring(sheenY, { stiffness: 220, damping: 26 });
  const cardSpecular = useMotionTemplate`radial-gradient(360px circle at ${smoothSheenX}% ${smoothSheenY}%, rgba(255,255,255,0.55), transparent 65%)`;

  // Parallax offset for floating satellite cards
  const orbX = useSpring(useMotionValue(0), { stiffness: 90, damping: 18 });
  const orbY = useSpring(useMotionValue(0), { stiffness: 90, damping: 18 });
  const orbNegX = useTransform(orbX, (v) => -v * 1.15);
  const orbNegY = useTransform(orbY, (v) => -v * 1.15);

  // Magnetic pull on primary CTA button
  const ctaX = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const ctaY = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });

  // Auto-cycle steps and scenarios smoothly
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => {
        const next = (prev + 1) % DEMO_STEPS.length;
        if (next === 1) {
          setScanCycleKey((k) => k + 1);
        }
        if (next === 0) {
          setScenarioIndex((s) => (s + 1) % DEMO_SCENARIOS.length);
        }
        return next;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const scenario = DEMO_SCENARIOS[scenarioIndex];
  const showHighlights = activeStep >= 1;
  const showMissing = activeStep >= 2;

  const handleHeroMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroSectionRef.current) return;
    const rect = heroSectionRef.current.getBoundingClientRect();

    // Parallax vector (-14px to +14px)
    orbX.set(((e.clientX - rect.left) / rect.width - 0.5) * 28);
    orbY.set(((e.clientY - rect.top) / rect.height - 0.5) * 22);
  };

  const handleCardMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cardRotateY.set((px - 0.5) * 11);
    cardRotateX.set((0.5 - py) * 9);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleCardMouseLeave = () => {
    cardRotateX.set(0);
    cardRotateY.set(0);
    sheenX.set(50);
    sheenY.set(50);
  };

  const handleCtaMouseMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    ctaX.set(dx * 0.16);
    ctaY.set(dy * 0.22);
  };

  const handleCtaMouseLeave = () => {
    ctaX.set(0);
    ctaY.set(0);
  };

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    if (idx >= 1) setScanCycleKey((k) => k + 1);
  };

  const handleSelectScenario = (idx: number) => {
    setScenarioIndex(idx);
    setActiveStep(1);
    setScanCycleKey((k) => k + 1);
  };

  return (
    <section
      id="top"
      ref={heroSectionRef}
      onMouseMove={handleHeroMouseMove}
      className="no-print relative isolate overflow-x-clip pt-12 pb-16 sm:pt-16 sm:pb-24"
    >
      {/* Studio-Grade Living Fluid Silk Mesh Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <HeroMeshCanvas containerRef={heroSectionRef} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Hero Split */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left copy column */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-[clamp(2.6rem,4.9vw,4.35rem)] font-medium leading-[1.05] tracking-[-0.025em] text-[#0F2138] [text-wrap:balance]">
              <span className="inline-flex flex-wrap gap-x-[0.26em]">
                {heroLineOne.map((word, idx) => (
                  <span key={`${language}-l1-${idx}`} className="inline-block overflow-hidden pb-1">
                    <motion.span
                      className="inline-block"
                      initial={
                        prefersReducedMotion
                          ? false
                          : { y: '105%', rotateX: -38, opacity: 0 }
                      }
                      animate={{ y: 0, rotateX: 0, opacity: 1 }}
                      transition={{
                        duration: 0.72,
                        delay: idx * 0.1,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
              <br />
              <span className="relative inline-flex flex-wrap gap-x-[0.26em]">
                {heroLineTwo.map((word, idx) => (
                  <span key={`${language}-l2-${idx}`} className="inline-block overflow-hidden pb-1.5">
                    <motion.span
                      className={`inline-block ${idx === 1 ? 'text-[#C84B1D]' : ''}`}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { y: '105%', rotateX: -38, opacity: 0 }
                      }
                      animate={{ y: 0, rotateX: 0, opacity: 1 }}
                      transition={{
                        duration: 0.75,
                        delay: 0.22 + idx * 0.11,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
                {/* Animated hand-drawn kinetic underline sweep */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 16"
                  fill="none"
                  className="pointer-events-none absolute -bottom-1 left-0 h-3.5 w-[92%] max-w-[280px]"
                >
                  <motion.path
                    key={`underline-${language}`}
                    d="M4 11.5C64 4.5 178 2.5 256 10.5"
                    stroke="#C84B1D"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.52,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </svg>
              </span>
            </h1>

            <motion.p
              key={`hero-sub-${language}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#4A5A6E] sm:text-lg"
            >
              {t.heroSubtitle}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              {/* Magnetic sheen primary CTA */}
              <motion.button
                type="button"
                onClick={onOpenLogin}
                onMouseMove={handleCtaMouseMove}
                onMouseLeave={handleCtaMouseLeave}
                style={prefersReducedMotion ? undefined : { x: ctaX, y: ctaY }}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.035 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#C84B1D] px-7 py-3.5 text-base font-medium text-white shadow-[0_14px_30px_-12px_rgba(200,75,29,0.55)] transition-colors duration-150 hover:bg-[#AE3E15] cursor-pointer whitespace-nowrap shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
                <span className="relative z-10">{t.heroPrimaryCta}</span>
                <ArrowRight
                  className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>

              <motion.a
                href="#find-freelancer"
                data-cursor-theme="navy"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white/90 px-5 py-3.5 text-sm font-medium text-[#0F2138] backdrop-blur-xs transition-colors duration-150 hover:border-[#0F2138]/35 hover:bg-white whitespace-nowrap shrink-0"
              >
                <span>{t.heroSecondaryCta}</span>
              </motion.a>
            </motion.div>
          </div>

          {/* Right 3D-Tilt Animated Live Honesty Scanner Stage */}
          <div className="relative lg:col-span-6" style={{ perspective: 1150 }}>
            {/* Floating Parallax Satellite Card — Top Right (Desktop XL) */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: orbX, y: orbY }}
              className="pointer-events-none absolute -top-5 -right-3 z-20 hidden xl:block"
            >
              <div className="animate-float-a flex items-center gap-2 rounded-[16px] border border-[#0F766E]/25 bg-white/95 px-3.5 py-2 shadow-[0_14px_32px_-16px_rgba(15,33,56,0.22)] backdrop-blur-md">
                <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                <span className="font-mono text-[11px] font-semibold text-[#0F2138]">
                  Slice-verified · 0 guesses
                </span>
              </div>
            </motion.div>

            {/* Floating Parallax Satellite Card — Bottom Left (Desktop XL) */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: orbNegX, y: orbNegY }}
              className="pointer-events-none absolute -bottom-5 -left-4 z-20 hidden xl:block"
            >
              <div className="animate-float-b flex items-center gap-2 rounded-[16px] border border-[#C84B1D]/25 bg-white/95 px-3.5 py-2 shadow-[0_14px_32px_-16px_rgba(200,75,29,0.22)] backdrop-blur-md">
                <HelpCircle className="h-4 w-4 text-[#C84B1D]" />
                <span className="text-[11px] font-semibold text-[#0F2138]">
                  Vague words caught live
                </span>
              </div>
            </motion.div>

            <motion.div
              ref={cardRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 26, scale: 0.96, rotateX: 6 }
              }
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotateX: smoothRotateX,
                      rotateY: smoothRotateY,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="relative overflow-hidden rounded-[28px] border border-[#0F2138]/12 bg-white/95 p-6 shadow-[0_22px_54px_-24px_rgba(15,33,56,0.20)] backdrop-blur-sm sm:p-8"
              aria-label="Interactive example of turning a vague request into Confirmed, Unclear, and Missing findings"
            >
              {/* Specular cursor-tracking glass sheen */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-[28px]"
                  style={{ background: cardSpecular }}
                />
              )}

              {/* Animated top cycle progress hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-[#0F2138]/5"
              >
                <motion.div
                  key={`${scenario.id}-${activeStep}-${scanCycleKey}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 3.35,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="h-full w-full bg-gradient-to-r from-[#0F766E] via-[#C84B1D] to-[#0F2138]"
                />
              </div>

              {/* Demo header + scenario & step switchers */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#0F2138]/8 pb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCF0E8] text-[#C84B1D]">
                    <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#0F2138]">
                    {t.livePreviewTitle}
                  </span>
                </div>

                {/* Animated layoutId step pills */}
                <div className="flex items-center gap-1 rounded-full bg-[#F9F8F6] p-1">
                  {DEMO_STEPS.map((step, idx) => {
                    const isActive = activeStep === idx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => handleSelectStep(idx)}
                        className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'text-[#0F2138]'
                            : 'text-[#4A5A6E] hover:text-[#0F2138]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="hero-demo-step-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full bg-white shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{step.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Scenario Selector Chips */}
              <div className="relative z-20 mt-3.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#4A5A6E] mr-1">
                  {t.tryMessageLabel}
                </span>
                {DEMO_SCENARIOS.map((item, idx) => {
                  const selected = idx === scenarioIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectScenario(idx)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#0F2138] text-white shadow-xs'
                          : 'bg-[#F9F8F6] text-[#4A5A6E] hover:bg-[#0F2138]/8 hover:text-[#0F2138]'
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Verbatim Message Box with Live Laser Honesty Scan Beam */}
              <div className="relative z-20 mt-4 overflow-hidden rounded-[20px] border border-[#0F2138]/8 bg-[#F9F8F6] p-5">
                {/* Sweeping Honesty Scan Beam */}
                <AnimatePresence>
                  {showHighlights && !prefersReducedMotion && (
                    <motion.div
                      key={`beam-${scenario.id}-${scanCycleKey}`}
                      aria-hidden="true"
                      initial={{ x: '-30%', opacity: 0 }}
                      animate={{ x: '130%', opacity: [0, 0.95, 0.95, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute inset-y-0 left-0 z-20 w-24 bg-gradient-to-r from-transparent via-[#C84B1D]/28 to-transparent"
                    >
                      <div className="h-full w-[2px] mx-auto bg-gradient-to-b from-transparent via-[#C84B1D] to-transparent shadow-[0_0_16px_rgba(200,75,29,0.7)]" />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mb-2 flex items-center justify-between text-xs text-[#4A5A6E]">
                  <span className="font-medium">Client message (verbatim)</span>
                  <span className="font-mono text-[11px] text-[#0F766E]">
                    {showHighlights ? 'Scanning spans…' : 'Raw text'}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={scenario.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-xl sm:text-2xl text-[#0F2138] leading-snug"
                  >
                    {scenario.tokens.map((tok, i) => {
                      if (!tok.kind) {
                        return <span key={i}>{tok.text}</span>;
                      }
                      const isConfirmed = tok.kind === 'confirmed';
                      return (
                        <motion.span
                          key={`${scenario.id}-${i}`}
                          animate={
                            showHighlights
                              ? { scale: [1, 1.05, 1] }
                              : { scale: 1 }
                          }
                          transition={{
                            duration: 0.38,
                            delay: showHighlights ? i * 0.06 : 0,
                          }}
                          className={`relative inline-block rounded-md px-1.5 py-0.5 transition-colors duration-300 ${
                            showHighlights
                              ? isConfirmed
                                ? 'bg-[#EAF2EC] text-[#0F766E] underline decoration-[#0F766E]/45 decoration-2 underline-offset-4'
                                : 'bg-[#FCF0E8] text-[#C84B1D] underline decoration-[#C84B1D]/45 decoration-2 underline-offset-4'
                              : 'text-[#0F2138]'
                          }`}
                        >
                          {tok.text}
                        </motion.span>
                      );
                    })}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Animated SVG Energy Signal Trace flowing from message to findings */}
              <div aria-hidden="true" className="relative z-20 flex justify-center py-1.5">
                <svg viewBox="0 0 220 22" className="h-5 w-48 overflow-visible">
                  <path
                    d="M110 0 L110 22 M110 6 C72 6 42 10 26 22 M110 6 C148 6 178 10 194 22"
                    stroke="rgba(15,33,56,0.12)"
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {showHighlights && !prefersReducedMotion && (
                    <motion.path
                      key={`trace-${scenario.id}-${activeStep}`}
                      d="M110 0 L110 22 M110 6 C72 6 42 10 26 22 M110 6 C148 6 178 10 194 22"
                      stroke={showMissing ? '#0F766E' : '#C84B1D'}
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0.9 }}
                      animate={{ pathLength: 1, opacity: [0.95, 0.55] }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </svg>
              </div>

              {/* Extracted Finding Rows with Spring Stagger */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={scenario.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="relative z-20 space-y-2.5"
                >
                  <motion.div
                    data-cursor-theme="green"
                    animate={{
                      opacity: showHighlights ? 1 : 0.45,
                      x: showHighlights ? 0 : -4,
                      scale: showHighlights ? 1 : 0.99,
                    }}
                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[#0F766E]/15 bg-[#EAF2EC]/65 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0F2138]">
                        {scenario.confirmedTitle}
                      </p>
                      <p className="text-xs text-[#4A5A6E]">{scenario.confirmedSub}</p>
                    </div>
                    <StatusPill status="confirmed" compact />
                  </motion.div>

                  <motion.div
                    data-cursor-theme="orange"
                    animate={{
                      opacity: showHighlights ? 1 : 0.45,
                      x: showHighlights ? 0 : -4,
                      scale: showHighlights ? 1 : 0.99,
                    }}
                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 24,
                      delay: 0.05,
                    }}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[#C84B1D]/15 bg-[#FCF0E8]/75 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0F2138]">
                        {scenario.unclearTitle}
                      </p>
                      <p className="text-xs text-[#4A5A6E]">{scenario.unclearSub}</p>
                    </div>
                    <StatusPill status="unclear" compact />
                  </motion.div>

                  <motion.div
                    data-cursor-theme="navy"
                    animate={{
                      opacity: showMissing ? 1 : 0.45,
                      x: showMissing ? 0 : -4,
                      scale: showMissing ? 1 : 0.99,
                    }}
                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 24,
                      delay: 0.1,
                    }}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[#0F2138]/12 bg-[#EBF2FA]/80 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0F2138]">
                        {scenario.missingTitle}
                      </p>
                      <p className="text-xs text-[#4A5A6E]">{scenario.missingSub}</p>
                    </div>
                    <StatusPill status="missing" compact />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <div className="relative z-20 mt-4 flex items-center justify-between gap-2 pt-2 text-xs text-[#4A5A6E]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeStep}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    {DEMO_STEPS[activeStep].caption}
                  </motion.span>
                </AnimatePresence>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#0F766E] whitespace-nowrap shrink-0">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  100% verified
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Kinetic Dual-Track Marquee Ribbon */}
        <LandingKineticMarquee />

        {/* Minimalist 3-step How It Works strip */}
        <div
          id="how-it-works"
          className="scroll-mt-20 mt-10 border-t border-[#0F2138]/10 pt-8 sm:mt-12 sm:pt-10"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {localizedWorkflowSteps.map((step, idx) => (
              <motion.div
                key={step.num}
                data-cursor-theme={step.cursorTheme}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`rounded-[16px] border border-[#0F2138]/10 bg-white/85 px-5 py-4 backdrop-blur-xs transition-colors duration-150 ${step.cardHover}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums ${step.badgeBg} ${step.badgeText}`}
                  >
                    {step.num}
                  </span>
                  <h2 className="font-display text-[15px] font-medium leading-snug text-[#0F2138]">
                    {step.title}
                  </h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5A6E]">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

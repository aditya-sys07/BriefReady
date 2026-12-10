import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lightbulb,
  Lock,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { buildClientFlagAlert, ChatbotFlagAlert } from '../engine/chatbot';
import {
  checkClientRequirements,
  CLIENT_MANDATORY_FIELDS,
  ClientRequirements,
  createEmptyClientRequirements,
  extractIsoDateIfPresent,
  formatCalendarDateToBriefText,
  formatClientCompleteBrief,
  getGoalSuggestions,
  getLocalTodayIso,
  MandatoryFieldKey,
  SAMPLE_CLIENT_COMPLETE,
  SAMPLE_CLIENT_INCOMPLETE,
  toggleCommaListItem,
} from '../engine/clientBrief';
import {
  DRAFT_NOTICE,
  LexiconTerm,
  PROJECT_TYPE_LABELS,
  ProjectType,
} from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { StatusPill } from './StatusPill';

type ClientStep = 'requirements' | 'check' | 'complete';

interface ClientWorkflowViewProps {
  userName: string;
  lexicon: LexiconTerm[];
  requirements: ClientRequirements;
  onChangeRequirements: (next: ClientRequirements) => void;
  onSwitchToFreelancer: (format?: 'solo' | 'startup') => void;
  onOpenRolePicker?: () => void;
  onGoToFindFreelancer: () => void;
  onFlagAlertChange?: (alert: ChatbotFlagAlert | null) => void;
  onAskChatbot?: (message: string) => void;
}

const PROJECT_TYPES: ProjectType[] = [
  'website',
  'mobile_app',
  'design_branding',
  'content_copy',
  'general',
];

const PAGES_QUICK_CHIPS: Record<ProjectType, string[]> = {
  website: ['Home', 'About', 'Services', 'Pricing', 'Contact', 'Portfolio', 'Blog', 'FAQ'],
  mobile_app: ['Login / Signup', 'Home Screen', 'Booking / Action Flow', 'Profile', 'Notifications', 'Settings'],
  design_branding: ['Primary Logo', 'Color & Typography Guide', 'Business Card', 'Social Media Kit', 'Brand Guidelines PDF'],
  content_copy: ['Home Page Copy', 'About Page Copy', '3 Service Pages', '4 SEO Blog Posts', 'Email Welcome Sequence'],
  general: ['Phase 1 Setup', 'Core Deliverable', 'Review & QA Package', 'Final Handover Docs'],
};

const FEATURES_QUICK_CHIPS: string[] = [
  'Contact / inquiry form',
  'WhatsApp click-to-chat button',
  'Appointment booking form',
  'Google Maps embed',
  'Photo gallery',
  'Payment checkout (UPI / Razorpay / Stripe)',
  'Admin / CMS for self-edits',
  'Informational only (no login/backend)',
];

const CONTENT_OWNER_PRESETS: string[] = [
  'Client will provide all text copy, photos, and logo before design starts.',
  'Client will provide logo and photos; freelancer will write the text copy.',
  'Freelancer will write copy and source stock photos for client approval.',
  'Shared — client sends rough notes and logo; freelancer polishes final copy.',
];

const TIMELINE_QUICK_CHIPS: string[] = [
  'Within 2 weeks from kickoff',
  'Within 3–4 weeks from kickoff',
  'Within 1–2 months from kickoff',
];

const BUDGET_QUICK_CHIPS: string[] = [
  '₹15,000 – ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '$500 – $1,000',
  '$1,000 – $2,500',
];

export function ClientWorkflowView({
  userName,
  lexicon,
  requirements,
  onChangeRequirements,
  onSwitchToFreelancer,
  onOpenRolePicker,
  onGoToFindFreelancer,
  onFlagAlertChange,
  onAskChatbot,
}: ClientWorkflowViewProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<ClientStep>('requirements');
  const [copied, setCopied] = useState(false);

  const checkResult = useMemo(
    () => checkClientRequirements(requirements, lexicon),
    [requirements, lexicon]
  );

  // Trigger proactive "Should I help you?" Chatbot popup when fields get flagged
  useEffect(() => {
    if (!onFlagAlertChange) return;

    if (step === 'complete') {
      onFlagAlertChange(null);
      return;
    }

    if (step === 'check') {
      onFlagAlertChange(buildClientFlagAlert(checkResult.issues));
      return;
    }

    // In Stage 1 (Requirements box): notify after a brief pause if any typed field is flagged Unclear
    const typedUnclearIssues = checkResult.issues.filter(
      (i) => i.severity === 'unclear' && requirements[i.fieldKey].trim().length > 0
    );

    if (typedUnclearIssues.length === 0) {
      onFlagAlertChange(null);
      return;
    }

    const timer = window.setTimeout(() => {
      onFlagAlertChange(buildClientFlagAlert(typedUnclearIssues));
    }, 650);

    return () => window.clearTimeout(timer);
  }, [step, checkResult.issues, requirements, onFlagAlertChange]);

  const updateField = <K extends keyof ClientRequirements>(
    key: K,
    value: ClientRequirements[K]
  ) => {
    onChangeRequirements({ ...requirements, [key]: value });
  };

  const toggleItemInCommaField = (
    key: 'pagesAndScope' | 'coreFeatures',
    item: string
  ) => {
    const nextValue = toggleCommaListItem(requirements[key], item, {
      isCountedPagesField: key === 'pagesAndScope',
      projectType: requirements.projectType,
    });
    updateField(key, nextValue);
  };

  const goalSuggestions = useMemo(
    () =>
      getGoalSuggestions(requirements.goalAndOverview, requirements.projectType),
    [requirements.goalAndOverview, requirements.projectType]
  );

  const selectedCalendarIso = useMemo(
    () => extractIsoDateIfPresent(requirements.targetDeadline),
    [requirements.targetDeadline]
  );

  const todayIso = useMemo(() => getLocalTodayIso(), []);

  const handleFieldBlur = (fieldKey: MandatoryFieldKey) => {
    if (!onFlagAlertChange) return;
    if (requirements[fieldKey].trim().length === 0) return;
    const typedUnclearIssues = checkResult.issues.filter(
      (i) => i.severity === 'unclear' && requirements[i.fieldKey].trim().length > 0
    );
    if (typedUnclearIssues.length > 0) {
      onFlagAlertChange(buildClientFlagAlert(typedUnclearIssues));
    }
  };

  const goToStep = (next: ClientStep) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunCheck = () => {
    if (checkResult.isComplete) {
      onFlagAlertChange?.(null);
      goToStep('complete');
    } else {
      onFlagAlertChange?.(buildClientFlagAlert(checkResult.issues));
      goToStep('check');
    }
  };

  const handleCopyBrief = async () => {
    const text = formatClientCompleteBrief(requirements, 'txt');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = (ext: 'md' | 'txt') => {
    const content = formatClientCompleteBrief(requirements, ext);
    const mime =
      ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    downloadTextFile(`client-brief-${requirements.projectType}.${ext}`, content, mime);
  };

  const steps: Array<{ id: ClientStep; num: string; title: string; subtitle: string }> = [
    {
      id: 'requirements',
      num: '01',
      title: t.clientStep1Title,
      subtitle: t.clientStep1Sub,
    },
    {
      id: 'check',
      num: '02',
      title: t.clientStep2Title,
      subtitle: t.clientStep2Sub,
    },
    {
      id: 'complete',
      num: '03',
      title: t.clientStep3Title,
      subtitle: t.clientStep3Sub,
    },
  ];

  const completionFraction = checkResult.confirmedCount / 6;

  return (
    <section
      aria-labelledby="client-workflow-heading"
      data-cursor-theme="green"
      className="no-print py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        {/* Header & Switch Role */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              {userName && userName !== 'Client Workspace'
                ? `${t.clientPathPrefix} ${userName}`
                : t.clientPathPrefix.replace(/\s*·\s*$/, '')}
            </p>
            <h1
              id="client-workflow-heading"
              className="mt-1.5 font-display text-3xl font-medium tracking-tight text-[#0F2138] sm:text-4xl"
            >
              {t.clientHeading}
            </h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#4A5A6E]">
              <Lock className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
              <span>{t.sourcePrivacyNote}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Workspace role switcher"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#0F2138]/12 bg-white p-1"
            >
              <button
                type="button"
                aria-pressed={false}
                onClick={() => onSwitchToFreelancer('solo')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.formatSoloTitle}
              </button>
              <button
                type="button"
                aria-pressed={false}
                onClick={() => onSwitchToFreelancer('startup')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.formatStartupTitle}
              </button>
              <button
                type="button"
                aria-pressed={true}
                className="rounded-full bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap"
              >
                {t.navClientBrief}
              </button>
            </div>
            {onOpenRolePicker && (
              <button
                type="button"
                onClick={onOpenRolePicker}
                className="text-xs font-medium text-[#4A5A6E] underline decoration-[#0F2138]/20 underline-offset-2 hover:text-[#0F2138] cursor-pointer whitespace-nowrap"
              >
                {t.navSwitchRole}
              </button>
            )}
          </div>
        </motion.div>

        {/* Live 0/6 -> 6/6 completion meter */}
        <div className="mt-5 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#0F2138]/8">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#0F766E] to-[#1D9A8F]"
              initial={false}
              animate={{ scaleX: completionFraction }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums whitespace-nowrap">
            {checkResult.confirmedCount}/6
          </span>
        </div>

        {/* 3-Step Workflow Strip */}
        <div
          aria-label="Client workflow progress"
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {steps.map((s) => {
            const isActive = step === s.id;
            const isLockedComplete = s.id === 'complete' && !checkResult.isComplete;

            return (
              <motion.button
                key={s.id}
                type="button"
                data-cursor-theme={s.id === 'check' ? 'orange' : 'green'}
                disabled={isLockedComplete}
                onClick={() => goToStep(s.id)}
                whileHover={
                  isLockedComplete || prefersReducedMotion ? undefined : { y: -2 }
                }
                whileTap={
                  isLockedComplete || prefersReducedMotion ? undefined : { scale: 0.99 }
                }
                className={`relative flex items-center gap-3.5 rounded-[20px] border p-4 text-left transition-colors ${
                  isActive
                    ? s.id === 'check'
                      ? 'border-[#C84B1D] bg-[#FCF0E8]/85'
                      : 'border-[#0F766E] bg-[#EAF2EC]/80'
                    : 'border-[#0F2138]/10 bg-white'
                } ${
                  isLockedComplete
                    ? 'opacity-55 cursor-not-allowed'
                    : 'cursor-pointer hover:border-[#0F2138]/30'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="client-step-highlight"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[20px] ring-2 ${
                      s.id === 'check' ? 'ring-[#C84B1D]/35' : 'ring-[#0F766E]/35'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                    s.id === 'check'
                      ? 'bg-[#FCF0E8] text-[#C84B1D]'
                      : 'bg-[#EAF2EC] text-[#0F766E]'
                  }`}
                >
                  {s.num}
                </span>
                <div className="relative z-10 min-w-0">
                  <p className="text-sm font-semibold text-[#0F2138] truncate">
                    {s.title}
                  </p>
                  <p className="text-xs text-[#4A5A6E] truncate">{s.subtitle}</p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Persistent Draft Notice */}
        <div className="mt-5 rounded-[14px] bg-[#EBF2FA]/75 px-4 py-2.5 text-xs leading-relaxed text-[#0F2138]">
          {DRAFT_NOTICE}
        </div>

        {/* Animated stage switcher */}
        <AnimatePresence mode="wait">
          {/* STAGE 1: Requirements box (6 mandatory fields) */}
          {step === 'requirements' && (
            <motion.div
              key="stage-requirements"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 rounded-[26px] border border-[#0F2138]/10 bg-white p-6 shadow-[0_10px_34px_-22px_rgba(15,33,56,0.14)] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2138]/8 pb-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#0F2138]">
                    {t.clientStep1Title}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A5A6E]">
                    {t.clientReqDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => onChangeRequirements({ ...SAMPLE_CLIENT_INCOMPLETE })}
                    className="rounded-full border border-[#C84B1D]/25 bg-[#FCF0E8]/60 px-3.5 py-1.5 text-xs font-medium text-[#C84B1D] hover:bg-[#FCF0E8] cursor-pointer whitespace-nowrap"
                  >
                    {t.clientLoadVague}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => onChangeRequirements({ ...SAMPLE_CLIENT_COMPLETE })}
                    className="rounded-full border border-[#0F766E]/25 bg-[#EAF2EC]/70 px-3.5 py-1.5 text-xs font-medium text-[#0F766E] hover:bg-[#EAF2EC] cursor-pointer whitespace-nowrap"
                  >
                    {t.clientLoadComplete}
                  </motion.button>
                </div>
              </div>

              {/* Project Type & Title */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="md:col-span-7">
                  <span className="block text-xs font-medium text-[#4A5A6E] mb-2">
                    {t.clientProjectType}
                  </span>
                  <div className="flex flex-wrap gap-1.5 rounded-[16px] bg-[#F9F8F6] p-1.5">
                    {PROJECT_TYPES.map((pt) => {
                      const active = requirements.projectType === pt;
                      return (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => updateField('projectType', pt)}
                          className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'text-white'
                              : 'text-[#4A5A6E] hover:bg-white hover:text-[#0F2138]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="client-project-type-pill"
                              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                              className="absolute inset-0 rounded-full bg-[#0F2138]"
                            />
                          )}
                          <span className="relative z-10">{PROJECT_TYPE_LABELS[pt]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="md:col-span-5">
                  <label
                    htmlFor="client-project-title"
                    className="block text-xs font-medium text-[#4A5A6E] mb-2"
                  >
                    {t.clientProjectTitle}
                  </label>
                  <input
                    id="client-project-title"
                    type="text"
                    value={requirements.projectTitle}
                    onChange={(e) => updateField('projectTitle', e.target.value)}
                    placeholder="e.g., BrightSmile Clinic Website"
                    className="w-full rounded-[14px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3.5 py-2.5 text-sm text-[#0F2138] transition-colors focus:border-[#0F766E] focus:bg-white"
                  />
                </div>
              </div>

              {/* 6 Mandatory Fields */}
              <div className="mt-7 space-y-5">
                {CLIENT_MANDATORY_FIELDS.map((field, fieldIdx) => {
                  const status = checkResult.fieldStatus[field.key];
                  const hasText = requirements[field.key].trim().length > 0;
                  const fieldIssue = hasText
                    ? checkResult.issues.find((i) => i.fieldKey === field.key)
                    : undefined;
                  const isFlagged = Boolean(fieldIssue && fieldIssue.severity === 'unclear');
                  return (
                    <motion.div
                      key={field.key}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(fieldIdx * 0.04, 0.2),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-[18px] border p-4 transition-colors sm:p-5 ${
                        isFlagged
                          ? 'border-[#C84B1D]/35 bg-[#FCF0E8]/35'
                          : status === 'confirmed'
                            ? 'border-[#0F766E]/25 bg-[#EAF2EC]/25'
                            : 'border-[#0F2138]/10 bg-[#F9F8F6]/65'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <label
                          htmlFor={`client-field-${field.key}`}
                          className="text-sm font-semibold text-[#0F2138]"
                        >
                          <span className="font-mono text-xs text-[#0F766E] mr-2">
                            0{field.number}
                          </span>
                          {field.label}{' '}
                          <span className="text-xs font-normal text-[#C84B1D]">*</span>
                        </label>
                        {hasText && (
                          <motion.div
                            key={`${field.key}-${status}`}
                            initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          >
                            <StatusPill status={status} compact />
                          </motion.div>
                        )}
                      </div>
                      <p className="text-xs text-[#4A5A6E] mb-2.5">{field.prompt}</p>

                      {/* Field 05: Real Calendar Date Picker + quick duration presets */}
                      {field.key === 'targetDeadline' && (
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/30 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2138] shadow-2xs">
                            <Calendar
                              className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="whitespace-nowrap">Pick launch date:</span>
                            <input
                              type="date"
                              aria-label="Pick target launch date from calendar"
                              min={todayIso}
                              value={selectedCalendarIso}
                              onChange={(e) => {
                                if (e.target.value) {
                                  updateField(
                                    'targetDeadline',
                                    formatCalendarDateToBriefText(e.target.value)
                                  );
                                }
                              }}
                              className="bg-transparent font-mono text-xs text-[#0F2138] focus:outline-none cursor-pointer"
                            />
                          </label>
                          {TIMELINE_QUICK_CHIPS.map((preset) => (
                            <motion.button
                              key={preset}
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                              onClick={() => updateField('targetDeadline', preset)}
                              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                requirements.targetDeadline.trim() === preset
                                  ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                                  : 'border-[#0F2138]/12 bg-white text-[#4A5A6E] hover:border-[#0F766E]/40 hover:text-[#0F2138]'
                              }`}
                            >
                              {preset}
                            </motion.button>
                          ))}
                        </div>
                      )}

                      {/* Field 04: 1-click Content & Asset Ownership presets */}
                      {field.key === 'contentOwner' && (
                        <div className="mb-3">
                          <p className="text-[11px] font-medium text-[#4A5A6E] mb-1.5">
                            Quick pick (click one — no need to type):
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {CONTENT_OWNER_PRESETS.map((preset) => {
                              const active = requirements.contentOwner.trim() === preset;
                              return (
                                <motion.button
                                  key={preset}
                                  type="button"
                                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                                  onClick={() => updateField('contentOwner', preset)}
                                  className={`rounded-full border px-3 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                      ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                                      : 'border-[#0F2138]/12 bg-white text-[#0F2138] hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/45'
                                  }`}
                                >
                                  {preset}
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Field 02: Clickable Pages / Deliverables chips */}
                      {field.key === 'pagesAndScope' && (
                        <div className="mb-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-[#4A5A6E] mr-1">
                            Quick pick:
                          </span>
                          {(PAGES_QUICK_CHIPS[requirements.projectType] || PAGES_QUICK_CHIPS.website).map(
                            (item) => {
                              const selected = requirements.pagesAndScope
                                .toLowerCase()
                                .includes(item.toLowerCase());
                              return (
                                <motion.button
                                  key={item}
                                  type="button"
                                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                                  onClick={() => toggleItemInCommaField('pagesAndScope', item)}
                                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                    selected
                                      ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                                      : 'border-[#0F2138]/12 bg-white text-[#4A5A6E] hover:border-[#0F766E]/40 hover:text-[#0F2138]'
                                  }`}
                                >
                                  {selected ? `✓ ${item}` : `+ ${item}`}
                                </motion.button>
                              );
                            }
                          )}
                        </div>
                      )}

                      {/* Field 03: Clickable Must-Have Features chips */}
                      {field.key === 'coreFeatures' && (
                        <div className="mb-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-[#4A5A6E] mr-1">
                            Quick pick:
                          </span>
                          {FEATURES_QUICK_CHIPS.map((item) => {
                            const selected = requirements.coreFeatures
                              .toLowerCase()
                              .includes(item.toLowerCase());
                            return (
                              <motion.button
                                key={item}
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                                onClick={() => toggleItemInCommaField('coreFeatures', item)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                                    : 'border-[#0F2138]/12 bg-white text-[#4A5A6E] hover:border-[#0F766E]/40 hover:text-[#0F2138]'
                                }`}
                              >
                                {selected ? `✓ ${item}` : `+ ${item}`}
                              </motion.button>
                            );
                          })}
                        </div>
                      )}

                      {/* Field 06: Clickable Budget Range chips */}
                      {field.key === 'budgetRange' && (
                        <div className="mb-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-[#4A5A6E] mr-1">
                            Quick pick:
                          </span>
                          {BUDGET_QUICK_CHIPS.map((preset) => {
                            const active = requirements.budgetRange.trim() === preset;
                            return (
                              <motion.button
                                key={preset}
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                                onClick={() => updateField('budgetRange', preset)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'border-[#0F766E] bg-[#EAF2EC] text-[#0F766E]'
                                    : 'border-[#0F2138]/12 bg-white text-[#4A5A6E] hover:border-[#0F766E]/40 hover:text-[#0F2138]'
                                }`}
                              >
                                {preset}
                              </motion.button>
                            );
                          })}
                        </div>
                      )}

                      <textarea
                        id={`client-field-${field.key}`}
                        rows={2}
                        value={requirements[field.key]}
                        onChange={(e) => updateField(field.key, e.target.value)}
                        onBlur={() => handleFieldBlur(field.key)}
                        placeholder={field.placeholder}
                        className={`w-full resize-y rounded-[12px] border bg-white px-3.5 py-2.5 text-sm text-[#0F2138] placeholder:text-[#4A5A6E]/65 transition-colors ${
                          isFlagged
                            ? 'border-[#C84B1D]/55 focus:border-[#C84B1D]'
                            : 'border-[#0F2138]/15 focus:border-[#0F766E]'
                        }`}
                      />

                      {/* Field 01: Smart contextual suggestions when user types a short overview */}
                      <AnimatePresence>
                        {field.key === 'goalAndOverview' &&
                          goalSuggestions.length > 0 &&
                          status !== 'confirmed' && (
                            <motion.div
                              data-testid="goal-suggestions"
                              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="mt-2.5 rounded-[14px] border border-[#0F766E]/20 bg-[#EAF2EC]/50 p-3"
                            >
                              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] mb-2">
                                <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Suggested completions — click one to use:</span>
                              </p>
                              <div className="space-y-1.5">
                                {goalSuggestions.map((suggestion) => (
                                  <motion.button
                                    key={suggestion}
                                    type="button"
                                    whileHover={prefersReducedMotion ? undefined : { x: 3 }}
                                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                                    onClick={() => updateField('goalAndOverview', suggestion)}
                                    className="block w-full rounded-[10px] border border-[#0F766E]/15 bg-white px-3 py-2 text-left text-xs leading-relaxed text-[#0F2138] hover:border-[#0F766E] hover:bg-[#EAF2EC]/40 transition-colors cursor-pointer"
                                  >
                                    {suggestion}
                                  </motion.button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                      </AnimatePresence>

                      <AnimatePresence>
                        {isFlagged && fieldIssue && (
                          <motion.div
                            role="alert"
                            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                            transition={{ duration: 0.22 }}
                            className="mt-2.5 flex flex-wrap items-start justify-between gap-2 rounded-[12px] bg-[#FCF0E8]/85 px-3 py-2 text-xs leading-relaxed text-[#0F2138]"
                          >
                            <p className="flex items-start gap-2 min-w-0 flex-1">
                              <AlertTriangle
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C84B1D]"
                                aria-hidden="true"
                              />
                              <span>{fieldIssue.message}</span>
                            </p>
                            {onAskChatbot && (
                              <button
                                type="button"
                                onClick={() =>
                                  onAskChatbot(
                                    `Here is how to fix "${field.label}":\n• ${fieldIssue.message}\n• Example: ${field.placeholder}`
                                  )
                                }
                                className="shrink-0 font-semibold text-[#C84B1D] hover:underline cursor-pointer whitespace-nowrap"
                              >
                                Help me write this
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

              {/* Optional context */}
              <div className="mt-7 grid grid-cols-1 gap-4 border-t border-[#0F2138]/8 pt-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="client-refs"
                    className="block text-xs font-medium text-[#4A5A6E] mb-1.5"
                  >
                    Design references / examples (optional)
                  </label>
                  <input
                    id="client-refs"
                    type="text"
                    value={requirements.designReferences}
                    onChange={(e) => updateField('designReferences', e.target.value)}
                    placeholder="Links or notes on look & feel"
                    className="w-full rounded-[12px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3.5 py-2 text-sm text-[#0F2138] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-hosting"
                    className="block text-xs font-medium text-[#4A5A6E] mb-1.5"
                  >
                    Hosting / technical constraints (optional)
                  </label>
                  <input
                    id="client-hosting"
                    type="text"
                    value={requirements.hostingAndConstraints}
                    onChange={(e) => updateField('hostingAndConstraints', e.target.value)}
                    placeholder="Existing domain, CMS, platform needs"
                    className="w-full rounded-[12px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3.5 py-2 text-sm text-[#0F2138] focus:bg-white"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F2138]/8 pt-5">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => onChangeRequirements(createEmptyClientRequirements())}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 px-4 py-2.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.clientClearFields}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={handleRunCheck}
                  className="br-cta-shimmer group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#0F766E] px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0B5E57] cursor-pointer whitespace-nowrap"
                >
                  <span className="relative z-10">{t.clientRunCheck}</span>
                  <ArrowRight
                    className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STAGE 2: Missing-info check (Flags gaps; client fixes) */}
          {step === 'check' && (
            <motion.div
              key="stage-check"
              data-testid="client-missing-check-panel"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 rounded-[26px] border border-[#C84B1D]/25 bg-white p-6 shadow-[0_10px_34px_-22px_rgba(15,33,56,0.14)] sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F2138]/8 pb-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#0F2138]">
                    {t.clientStep2Title}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A5A6E]">
                    {checkResult.isComplete
                      ? 'All 6 mandatory fields are clear and concrete. Your brief is ready to share!'
                      : `We found ${checkResult.issues.length} gap(s) or vague phrase(s) that freelancers usually have to ask about. Fix them inline below.`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    status="confirmed"
                    label={`Clear (${checkResult.confirmedCount}/6)`}
                  />
                  {checkResult.unclearCount > 0 && (
                    <StatusPill
                      status="unclear"
                      label={`Unclear (${checkResult.unclearCount})`}
                    />
                  )}
                  {checkResult.missingCount > 0 && (
                    <StatusPill
                      status="missing"
                      label={`Missing (${checkResult.missingCount})`}
                    />
                  )}
                </div>
              </div>

              {checkResult.isComplete ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="mt-6 rounded-[20px] bg-[#EAF2EC]/70 p-6 text-center"
                >
                  <motion.div
                    initial={prefersReducedMotion ? false : { scale: 0.5, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  >
                    <CheckCircle2
                      className="mx-auto h-11 w-11 text-[#0F766E]"
                      aria-hidden="true"
                    />
                  </motion.div>
                  <h3 className="mt-3 font-display text-xl font-medium text-[#0F2138]">
                    All 6 mandatory fields passed
                  </h3>
                  <p className="mt-1 text-sm text-[#4A5A6E]">
                    Zero missing details and zero vague terms detected.
                  </p>
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => goToStep('complete')}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0F766E] px-6 py-3 text-sm font-medium text-white hover:bg-[#0B5E57] cursor-pointer"
                  >
                    <span>View Complete Brief</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              ) : (
                <div className="mt-6 space-y-4">
                  {checkResult.issues.map((issue, idx) => {
                    const meta = CLIENT_MANDATORY_FIELDS.find(
                      (f) => f.key === issue.fieldKey
                    )!;
                    return (
                      <motion.div
                        key={issue.fieldKey}
                        initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        className="rounded-[18px] border border-[#C84B1D]/20 bg-[#FCF0E8]/45 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor={`fix-field-${issue.fieldKey}`}
                            className="text-sm font-semibold text-[#0F2138]"
                          >
                            {meta.number}. {issue.fieldLabel}
                          </label>
                          <StatusPill status={issue.severity} compact />
                        </div>
                        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#0F2138]">
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C84B1D]"
                            aria-hidden="true"
                          />
                          <span>{issue.message}</span>
                        </p>
                        {issue.fieldKey === 'targetDeadline' && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/30 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2138]">
                              <Calendar
                                className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
                                aria-hidden="true"
                              />
                              <span>Pick date:</span>
                              <input
                                type="date"
                                aria-label="Pick target launch date from calendar"
                                min={todayIso}
                                value={selectedCalendarIso}
                                onChange={(e) => {
                                  if (e.target.value) {
                                    updateField(
                                      'targetDeadline',
                                      formatCalendarDateToBriefText(e.target.value)
                                    );
                                  }
                                }}
                                className="bg-transparent font-mono text-xs text-[#0F2138] focus:outline-none cursor-pointer"
                              />
                            </label>
                          </div>
                        )}
                        {issue.fieldKey === 'contentOwner' && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {CONTENT_OWNER_PRESETS.map((preset) => (
                              <motion.button
                                key={preset}
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                                onClick={() => updateField('contentOwner', preset)}
                                className="rounded-full border border-[#0F2138]/12 bg-white px-3 py-1 text-left text-xs font-medium text-[#0F2138] hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/45 cursor-pointer"
                              >
                                {preset}
                              </motion.button>
                            ))}
                          </div>
                        )}
                        <textarea
                          id={`fix-field-${issue.fieldKey}`}
                          rows={2}
                          value={requirements[issue.fieldKey as MandatoryFieldKey]}
                          onChange={(e) =>
                            updateField(
                              issue.fieldKey as MandatoryFieldKey,
                              e.target.value
                            )
                          }
                          placeholder={meta.placeholder}
                          className="mt-3 w-full rounded-[12px] border border-[#0F2138]/15 bg-white px-3.5 py-2 text-sm text-[#0F2138] focus:border-[#0F766E]"
                        />
                      </motion.div>
                    );
                  })}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F2138]/8 pt-5">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => goToStep('requirements')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 px-4 py-2.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.clientEditReqs}</span>
                </motion.button>

                {checkResult.isComplete && (
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => goToStep('complete')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0F766E] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B5E57] cursor-pointer"
                  >
                    <span>{t.clientStep3Title}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* STAGE 3: Brief complete (Ready to share) */}
          {step === 'complete' && (
            <motion.div
              key="stage-complete"
              data-testid="client-brief-complete"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 rounded-[26px] border border-[#0F766E]/25 bg-white p-6 shadow-[0_14px_40px_-22px_rgba(15,118,110,0.2)] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F2138]/8 pb-5">
                <div>
                  <motion.div
                    initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>All 6 mandatory fields verified</span>
                  </motion.div>
                  <h2 className="mt-1 font-display text-2xl font-medium text-[#0F2138]">
                    {t.clientBriefCompleteHeading}
                  </h2>
                </div>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => goToStep('requirements')}
                  className="rounded-full border border-[#0F2138]/15 px-4 py-2 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer"
                >
                  {t.clientEditReqs}
                </motion.button>
              </div>

              <div className="mt-5 rounded-[20px] border border-[#0F2138]/10 bg-[#F9F8F6] p-5">
                <pre className="allow-select whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#0F2138]">
                  {formatClientCompleteBrief(requirements, 'txt')}
                </pre>
              </div>

              {/* Export + Find Freelancer actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#0F2138]/8 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={handleCopyBrief}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#0B5E57] cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? t.clientCopiedBrief : t.clientCopyBrief}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => handleDownload('md')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-4 py-2.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span>Download .md</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => handleDownload('txt')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-4 py-2.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span>Download .txt</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-4 py-2.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#4A5A6E]" aria-hidden="true" />
                    <span>Print</span>
                  </motion.button>
                </div>

                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={onGoToFindFreelancer}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C84B1D] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#AE3E15] cursor-pointer whitespace-nowrap"
                >
                  <span>{t.clientFindFreelancerBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

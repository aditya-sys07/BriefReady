import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { formatClientQuestionsText, formatDraftBriefText } from '../engine/export';
import {
  BUDGET_LABELS,
  BudgetBand,
  buildFreelancerIntroMessage,
  DEMO_FREELANCER_BANNER,
  EXPERIENCE_LABELS,
  ExperiencePref,
  LanguagePref,
  matchFreelancers,
  MatchTier,
  SURVEY_SKILL_OPTIONS,
  SurveyAnswers,
  URGENCY_LABELS,
  UrgencyPref,
  WORKING_STYLE_LABELS,
  WorkingStylePref,
} from '../engine/freelancers';
import {
  ClientQuestion,
  DraftBriefFields,
  PROJECT_TYPE_LABELS,
  ProjectType,
  QuestionTone,
  TO_BE_CONFIRMED,
} from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';
import { copyToClipboard } from '../utils/clipboard';

interface FreelancerSurveySectionProps {
  hasBrief: boolean;
  workspaceProjectType: ProjectType;
  brief: DraftBriefFields;
  questions: ClientQuestion[];
  tone: QuestionTone;
}

const TOTAL_STEPS = 7;

const TINT_CLASSES = {
  sage: 'bg-[#EAF2EC] text-[#0F766E]',
  peach: 'bg-[#FCF0E8] text-[#C84B1D]',
  butter: 'bg-[#FBF5DF] text-[#7A5410]',
  sky: 'bg-[#EBF2FA] text-[#0F2138]',
};

const TIER_CLASSES: Record<MatchTier, string> = {
  'Strong match': 'bg-[#EAF2EC] text-[#0F766E] border-[#0F766E]/20',
  'Good match': 'bg-[#EBF2FA] text-[#0F2138] border-[#0F2138]/15',
  'Partial match': 'bg-[#FBF5DF] text-[#7A5410] border-[#7A5410]/20',
};

export function FreelancerSurveySection({
  hasBrief,
  workspaceProjectType,
  brief,
  questions,
  tone,
}: FreelancerSurveySectionProps) {
  const confirmedDeliverable =
    hasBrief && brief.deliverableOverview !== TO_BE_CONFIRMED
      ? brief.deliverableOverview
      : '';

  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(0); // 0..6 = Questions 1..7, 7 = Results
  const [direction, setDirection] = useState(1);
  const [userEditedNeed, setUserEditedNeed] = useState(false);

  const [answers, setAnswers] = useState<SurveyAnswers>({
    projectNeed: '',
    projectType: workspaceProjectType,
    skills: [],
    budgetBand: 'not_sure',
    urgency: 'not_sure',
    language: 'not_sure',
    experience: 'not_sure',
    workingStyle: 'not_sure',
  });

  // Prefill Q1 gently when a workspace brief exists and the user hasn't typed a custom need yet
  useEffect(() => {
    if (!userEditedNeed) {
      setAnswers((prev) => ({
        ...prev,
        projectType: workspaceProjectType,
        projectNeed: confirmedDeliverable,
      }));
    }
  }, [workspaceProjectType, confirmedDeliverable, userEditedNeed]);

  // "Attach my brief" toggle in intro message (default OFF per spec; reset if brief is cleared)
  const [attachBrief, setAttachBrief] = useState(false);
  useEffect(() => {
    if (!hasBrief) {
      setAttachBrief(false);
    }
  }, [hasBrief]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const matches = useMemo(() => matchFreelancers(answers), [answers]);

  const briefSummaryText = useMemo(
    () => (hasBrief ? formatDraftBriefText(brief, workspaceProjectType, 'txt') : ''),
    [hasBrief, brief, workspaceProjectType]
  );

  const questionsText = useMemo(
    () => (hasBrief ? formatClientQuestionsText(questions, tone, 'txt') : ''),
    [hasBrief, questions, tone]
  );

  const toggleSkill = (skill: string) => {
    setAnswers((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter((s) => s !== skill)
          : [...prev.skills, skill],
      };
    });
  };

  const handleSkip = () => {
    // Skipping sets the current question gently to "not sure yet" and advances
    if (step === 0) {
      setAnswers((p) => ({ ...p, projectType: 'not_sure', projectNeed: '' }));
    } else if (step === 1) {
      setAnswers((p) => ({ ...p, skills: [] }));
    } else if (step === 2) {
      setAnswers((p) => ({ ...p, budgetBand: 'not_sure' }));
    } else if (step === 3) {
      setAnswers((p) => ({ ...p, urgency: 'not_sure' }));
    } else if (step === 4) {
      setAnswers((p) => ({ ...p, language: 'not_sure' }));
    } else if (step === 5) {
      setAnswers((p) => ({ ...p, experience: 'not_sure' }));
    } else if (step === 6) {
      setAnswers((p) => ({ ...p, workingStyle: 'not_sure' }));
    }
    setDirection(1);
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleRestart = () => {
    setDirection(-1);
    setStep(0);
    setUserEditedNeed(false);
    setAttachBrief(false);
    setAnswers({
      projectNeed: confirmedDeliverable,
      projectType: workspaceProjectType,
      skills: [],
      budgetBand: 'not_sure',
      urgency: 'not_sure',
      language: 'not_sure',
      experience: 'not_sure',
      workingStyle: 'not_sure',
    });
  };

  const handleCopyIntro = async (freelancerId: string) => {
    const target = matches.find((m) => m.freelancer.id === freelancerId);
    if (!target) return;
    const msg = buildFreelancerIntroMessage(target.freelancer, answers, {
      attachBrief: attachBrief && hasBrief,
      briefSummaryText,
      questionsText,
    });
    const ok = await copyToClipboard(msg);
    if (ok) {
      setCopiedId(freelancerId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === freelancerId ? null : prev));
      }, 2400);
    }
  };

  const chipClasses = (selected: boolean) =>
    `rounded-[16px] border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
      selected
        ? 'border-[#0F2138] bg-[#0F2138] text-white shadow-xs'
        : 'border-[#0F2138]/12 bg-[#F9F8F6] text-[#0F2138] hover:border-[#0F2138]/30 hover:bg-white'
    }`;

  return (
    <section
      id="find-freelancer"
      aria-labelledby="find-freelancer-heading"
      className="no-print scroll-mt-20 border-t border-[#0F2138]/10 bg-[#F3F0EA]/65 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <h2
            id="find-freelancer-heading"
            className="font-display text-3xl font-medium tracking-tight text-[#0F2138] sm:text-4xl [text-wrap:balance]"
          >
            {t.surveyTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A5A6E]">
            {t.surveyDesc}
          </p>
        </motion.div>

        {/* Persistent Demo Data honesty banner */}
        <motion.div
          role="note"
          data-testid="demo-freelancer-banner"
          data-cursor-theme="amber"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex items-start gap-3 rounded-[18px] border border-[#0F2138]/12 bg-[#FBF5DF]/80 px-4 py-3 text-xs leading-relaxed text-[#0F2138]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5410]" aria-hidden="true" />
          <span>{DEMO_FREELANCER_BANNER}</span>
        </motion.div>

        {/* Single calm guided card OR Your matches screen */}
        {step < TOTAL_STEPS ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.62, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 overflow-hidden rounded-[28px] border border-[#0F2138]/10 bg-white p-6 shadow-[0_14px_44px_-24px_rgba(15,33,56,0.18)] sm:p-10"
          >
            {/* Progress header */}
            <div className="flex items-center justify-between gap-4">
              <span
                data-testid="survey-progress-label"
                className="font-mono text-xs font-medium text-[#4A5A6E] tabular-nums"
              >
                Question {step + 1} of {TOTAL_STEPS}
              </span>
              <div
                className="h-1.5 flex-1 max-w-xs overflow-hidden rounded-full bg-[#F9F8F6]"
                aria-hidden="true"
              >
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#C84B1D]"
                  initial={false}
                  animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`survey-step-${step}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: direction * 26 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, x: direction * -22 }
                }
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
            {/* Step 1: What you need built */}
            {step === 0 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    What do you need built or created?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    {confirmedDeliverable
                      ? `Prefilled from your Confirmed deliverable ("${confirmedDeliverable}") — feel free to edit or choose a category.`
                      : 'Pick a broad category or type a short phrase in your own words.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      'website',
                      'mobile_app',
                      'design_branding',
                      'content_copy',
                      'general',
                    ] as ProjectType[]
                  ).map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() =>
                        setAnswers((p) => ({ ...p, projectType: pt }))
                      }
                      className={chipClasses(answers.projectType === pt)}
                    >
                      {PROJECT_TYPE_LABELS[pt]}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setAnswers((p) => ({ ...p, projectType: 'not_sure' }))
                    }
                    className={chipClasses(answers.projectType === 'not_sure')}
                  >
                    Not sure yet
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="survey-project-need"
                    className="block text-xs font-medium text-[#4A5A6E] mb-1.5"
                  >
                    Short description (optional)
                  </label>
                  <input
                    id="survey-project-need"
                    type="text"
                    value={answers.projectNeed}
                    onChange={(e) => {
                      setUserEditedNeed(true);
                      setAnswers((p) => ({ ...p, projectNeed: e.target.value }));
                    }}
                    placeholder="e.g., 5-page website for a local clinic"
                    className="w-full rounded-[14px] border border-[#0F2138]/15 bg-[#F9F8F6] px-4 py-3 text-sm text-[#0F2138] focus:border-[#0F2138] focus:bg-white"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Skills needed */}
            {step === 1 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    Which skills would help most?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    Select one or more, or choose &ldquo;Not sure yet&rdquo;.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SURVEY_SKILL_OPTIONS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={chipClasses(answers.skills.includes(skill))}
                    >
                      {skill}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, skills: [] }))}
                    className={chipClasses(answers.skills.length === 0)}
                  >
                    Not sure yet
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Budget range */}
            {step === 2 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    What rough budget range feels comfortable?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    No pressure — selecting a rough band simply surfaces sample profiles
                    in a similar range.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      'under_25k',
                      '25k_75k',
                      '75k_2l',
                      'above_2l',
                      'not_sure',
                    ] as BudgetBand[]
                  ).map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, budgetBand: band }))}
                      className={chipClasses(answers.budgetBand === band)}
                    >
                      {BUDGET_LABELS[band]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Timeline / urgency */}
            {step === 3 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    What timeline or urgency are you working with?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    Helps match availability without rushing scope.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      'urgent_1_2w',
                      'standard_3_6w',
                      'flexible_2m_plus',
                      'not_sure',
                    ] as UrgencyPref[]
                  ).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, urgency: u }))}
                      className={chipClasses(answers.urgency === u)}
                    >
                      {URGENCY_LABELS[u]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Preferred communication language */}
            {step === 4 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    Which communication language do you prefer?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    Choose whatever makes day-to-day updates easiest for you.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      { value: 'English', label: 'English' },
                      { value: 'Hindi', label: 'Hindi' },
                      { value: 'Hinglish', label: 'Hinglish' },
                      { value: 'Other', label: 'Other' },
                      { value: 'not_sure', label: 'Not sure yet' },
                    ] as Array<{ value: LanguagePref; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setAnswers((p) => ({ ...p, language: opt.value }))
                      }
                      className={chipClasses(answers.language === opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Experience level */}
            {step === 5 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    What experience level are you looking for?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    Match complexity with the right level of independence.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      'emerging',
                      'mid_level',
                      'senior',
                      'not_sure',
                    ] as ExperiencePref[]
                  ).map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, experience: exp }))}
                      className={chipClasses(answers.experience === exp)}
                    >
                      {EXPERIENCE_LABELS[exp]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 7: Working style */}
            {step === 6 && (
              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                    How do you prefer to collaborate?
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5A6E]">
                    Written async check-ins or regular live calls — pick what suits your
                    schedule.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      'async_first',
                      'weekly_calls',
                      'frequent_calls',
                      'not_sure',
                    ] as WorkingStylePref[]
                  ).map((ws) => (
                    <button
                      key={ws}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, workingStyle: ws }))}
                      className={chipClasses(answers.workingStyle === ws)}
                    >
                      {WORKING_STYLE_LABELS[ws]}
                    </button>
                  ))}
                </div>
              </div>
            )}

              </motion.div>
            </AnimatePresence>

            {/* Navigation footer */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F2138]/8 pt-6">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => {
                  setDirection(-1);
                  setStep((s) => Math.max(0, s - 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 px-4 py-2.5 text-sm font-medium text-[#0F2138] transition-colors hover:bg-[#F9F8F6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t.surveyBack}</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="rounded-full px-4 py-2.5 text-sm font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
                >
                  {t.surveySkip}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection(1);
                    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C84B1D] px-6 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-[#AE3E15] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{step === TOTAL_STEPS - 1 ? t.surveySeeMatches : t.surveyContinue}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Results screen: Your matches */
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#0F2138]/10 bg-white px-6 py-4">
              <div>
                <h3 className="font-display text-2xl font-medium text-[#0F2138]">
                  {t.surveyMatchesTitle}
                </h3>
                <p className="text-xs text-[#4A5A6E]">
                  Top {matches.length} sample profiles ranked transparently by weighted
                  overlap. Clicking &ldquo;Contact&rdquo; copies a draft intro to your
                  clipboard — nothing is sent.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2138] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={attachBrief}
                    disabled={!hasBrief}
                    onChange={(e) => setAttachBrief(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0F766E] cursor-pointer disabled:opacity-40"
                  />
                  <span className={!hasBrief ? 'text-[#4A5A6E]' : ''}>
                    Attach my brief{!hasBrief ? ' (create one above first)' : ''}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setDirection(-1);
                    setStep(0);
                  }}
                  className="rounded-full border border-[#0F2138]/15 px-3.5 py-1.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer"
                >
                  Edit answers
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1 rounded-full border border-[#0F2138]/15 px-3.5 py-1.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start over</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {matches.map(({ freelancer, tier, whyMatched }, idx) => {
                const isCopied = copiedId === freelancer.id;
                return (
                  <motion.article
                    key={freelancer.id}
                    data-cursor-theme={
                      tier === 'Strong match'
                        ? 'green'
                        : tier === 'Good match'
                          ? 'navy'
                          : 'amber'
                    }
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                    className="flex flex-col justify-between rounded-[24px] border border-[#0F2138]/10 bg-white p-6 shadow-[0_8px_28px_-22px_rgba(15,33,56,0.14)]"
                  >
                    <div>
                      {/* Profile header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            aria-hidden="true"
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-base font-semibold ${TINT_CLASSES[freelancer.accentTint]}`}
                          >
                            {freelancer.initials}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-base font-semibold text-[#0F2138] truncate">
                              {freelancer.name}
                            </h4>
                            <p className="text-xs text-[#4A5A6E]">
                              Sample profile · {freelancer.experienceLabel}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${TIER_CLASSES[tier]}`}
                        >
                          {tier}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#0F2138]">
                        {freelancer.specialty}
                      </p>

                      {/* Clean unboxed metadata rows */}
                      <dl className="mt-4 space-y-1.5 text-xs text-[#4A5A6E]">
                        <div className="flex flex-wrap gap-1.5">
                          <dt className="font-medium text-[#0F2138]">Skills:</dt>
                          <dd>{freelancer.skills.join(' · ')}</dd>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <dt className="font-medium text-[#0F2138]">Languages:</dt>
                          <dd>{freelancer.languages.join(', ')}</dd>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <dt className="font-medium text-[#0F2138]">Typical budget:</dt>
                          <dd>{freelancer.typicalBudgetLabel}</dd>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <dt className="font-medium text-[#0F2138]">Availability:</dt>
                          <dd>
                            {freelancer.availability} · {freelancer.workingStyleLabel}
                          </dd>
                        </div>
                      </dl>

                      {/* Transparent "Why this match" breakdown */}
                      <div className="mt-4 rounded-[16px] bg-[#F9F8F6] p-3.5">
                        <p className="text-xs font-semibold text-[#0F2138] mb-1.5">
                          Why this match
                        </p>
                        <ul className="space-y-1 text-xs text-[#4A5A6E]">
                          {whyMatched.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                                aria-hidden="true"
                              />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#0F2138]/8">
                      <button
                        type="button"
                        onClick={() => handleCopyIntro(freelancer.id)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2138] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1E334D] cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#EAF2EC]" aria-hidden="true" />
                            <span>Copied intro message to clipboard</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Contact (Copy intro message)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

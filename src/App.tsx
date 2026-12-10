import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChatbotWidget } from './components/ChatbotWidget';
import { ClientWorkflowView } from './components/ClientWorkflowView';
import { FaqSection } from './components/FaqSection';
import { FreelancerFormatPicker } from './components/FreelancerFormatPicker';
import { FreelancerStepBlocks } from './components/FreelancerStepBlocks';
import { FreelancerSurveySection } from './components/FreelancerSurveySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HonestyProofSection } from './components/HonestyProofSection';
import { LexiconDrawer } from './components/LexiconDrawer';
import { LoginScreen, LoginSession } from './components/LoginScreen';
import { PrintSheet } from './components/PrintSheet';
import { ReviewPane, WorkspaceTab } from './components/ReviewPane';
import { SourcePane } from './components/SourcePane';
import { analyzeRequest } from './engine/analyzer';
import {
  AppScreenContext,
  buildFreelancerFlagAlert,
  ChatbotFlagAlert,
} from './engine/chatbot';
import {
  ClientRequirements,
  createEmptyClientRequirements,
} from './engine/clientBrief';
import { cloneDefaultLexicon } from './engine/lexicon';
import { SampleRequest, WORKED_EXAMPLE_TEXT } from './engine/samples';
import { runBuiltInSelfTest, SelfTestReport } from './engine/selfTest';
import {
  ChecklistItem,
  ClientQuestion,
  createEmptyTeamBriefFields,
  DraftBriefFields,
  Finding,
  FindingCategory,
  FindingStatus,
  FreelancerFormat,
  LexiconCategory,
  LexiconTerm,
  ProjectType,
  QuestionTone,
  TeamBriefFields,
  TO_BE_CONFIRMED,
} from './engine/types';
import {
  buildChecklistFromBrief,
  buildDraftBriefFromFindings,
  computeIntegrityStats,
} from './engine/verification';
import { useLanguage } from './i18n/LanguageContext';
import {
  clearLocalWorkspace,
  readLocalWorkspace,
  writeLocalWorkspace,
} from './utils/clipboard';
import { isCopyAllowedNode, isEditableControl } from './utils/copyGuard';

interface PersistedWorkspace {
  projectType: ProjectType;
  rawText: string;
  hasAnalyzed: boolean;
  findings: Finding[];
  blockedCount: number;
  lowMatchWarning: string | null;
  briefOverrides: Partial<DraftBriefFields>;
  teamFields?: TeamBriefFields;
  checkedMap: Record<string, boolean>;
  customChecklistItems: ChecklistItem[];
  questions: ClientQuestion[];
  tone: QuestionTone;
  lexicon: LexiconTerm[];
}

declare global {
  interface Window {
    runBriefReadySelfTest?: () => SelfTestReport;
  }
}

type AppView = 'landing' | 'login' | 'client' | 'freelancer_pick' | 'freelancer_workspace';

export default function App() {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const surveyRef = useRef<HTMLDivElement | null>(null);

  // Navigation & Login state (single Login button -> Client or Freelancer workflow)
  const [view, setView] = useState<AppView>('landing');
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const [session, setSession] = useState<LoginSession | null>(null);
  const [freelancerFormat, setFreelancerFormat] = useState<FreelancerFormat>('solo');

  // Client 6-mandatory-field Requirements state
  const [clientRequirements, setClientRequirements] = useState<ClientRequirements>(() =>
    createEmptyClientRequirements()
  );
  const [clientFlagAlert, setClientFlagAlert] = useState<ChatbotFlagAlert | null>(null);
  const [chatOpenRequest, setChatOpenRequest] = useState<{
    seq: number;
    message?: string;
  } | null>(null);

  // Freelancer Workspace state
  const [projectType, setProjectType] = useState<ProjectType>('website');
  const [rawText, setRawText] = useState('');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [isEditingRaw, setIsEditingRaw] = useState(true);
  const [inputError, setInputError] = useState<string | null>(null);
  const lastAnalyzedSignatureRef = useRef<string>('');

  const [lexicon, setLexicon] = useState<LexiconTerm[]>(() => cloneDefaultLexicon());
  const [lexiconOpen, setLexiconOpen] = useState(false);

  const [findings, setFindings] = useState<Finding[]>([]);
  const [blockedCount, setBlockedCount] = useState(0);
  const [lowMatchWarning, setLowMatchWarning] = useState<string | null>(null);

  const [briefOverrides, setBriefOverrides] = useState<Partial<DraftBriefFields>>({});
  const [teamFields, setTeamFields] = useState<TeamBriefFields>(() =>
    createEmptyTeamBriefFields()
  );
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [customChecklistItems, setCustomChecklistItems] = useState<ChecklistItem[]>([]);
  const [questions, setQuestions] = useState<ClientQuestion[]>([]);
  const [tone, setTone] = useState<QuestionTone>('whatsapp');

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('findings');
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);

  // Local persistence strictly OFF by default
  const [rememberLocal, setRememberLocal] = useState(false);

  useEffect(() => {
    window.runBriefReadySelfTest = runBuiltInSelfTest;
    return () => {
      delete window.runBriefReadySelfTest;
    };
  }, []);

  // Recompute integrity stats live from verification gate (never hardcoded)
  const integrity = useMemo(
    () => computeIntegrityStats(rawText, findings, blockedCount),
    [rawText, findings, blockedCount]
  );

  // Recompute Draft Brief strictly from active Confirmed findings (+ explicit Tab 2 edits)
  const brief = useMemo(
    () => buildDraftBriefFromFindings(findings, briefOverrides),
    [findings, briefOverrides]
  );

  // Recompute Checklist strictly from Confirmed-only brief
  const checklist = useMemo(
    () => buildChecklistFromBrief(brief, checkedMap, customChecklistItems),
    [brief, checkedMap, customChecklistItems]
  );

  // Prevent accidental full-page Ctrl/Cmd+A selection or bulk-copying of site UI chrome
  // while keeping inputs, textareas, `.allow-select` output previews, and Copy buttons intact.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        if (!isEditableControl(document.activeElement)) {
          e.preventDefault();
        }
      }
    };

    const handleCopy = (e: ClipboardEvent) => {
      if (isEditableControl(document.activeElement) || isCopyAllowedNode(e.target)) {
        return;
      }
      const selection = window.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        isCopyAllowedNode(selection.anchorNode) &&
        isCopyAllowedNode(selection.focusNode)
      ) {
        return;
      }
      e.preventDefault();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('copy', handleCopy);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('copy', handleCopy);
    };
  }, []);

  // Save to localStorage ONLY when rememberLocal toggle is explicitly ON
  useEffect(() => {
    if (!rememberLocal) return;
    const snapshot: PersistedWorkspace = {
      projectType,
      rawText,
      hasAnalyzed,
      findings,
      blockedCount,
      lowMatchWarning,
      briefOverrides,
      teamFields,
      checkedMap,
      customChecklistItems,
      questions,
      tone,
      lexicon,
    };
    writeLocalWorkspace(snapshot);
  }, [
    rememberLocal,
    projectType,
    rawText,
    hasAnalyzed,
    findings,
    blockedCount,
    lowMatchWarning,
    briefOverrides,
    teamFields,
    checkedMap,
    customChecklistItems,
    questions,
    tone,
    lexicon,
  ]);

  const runAnalysis = useCallback(
    (
      textToAnalyze: string,
      targetType: ProjectType,
      targetLexicon: LexiconTerm[],
      options?: { switchToHighlights?: boolean; resetTab?: boolean }
    ) => {
      const switchToHighlights = options?.switchToHighlights ?? true;
      const resetTab = options?.resetTab ?? true;
      if (!textToAnalyze.trim()) {
        setInputError(
          'Paste a client request or choose a sample above before generating a draft brief.'
        );
        return;
      }
      setInputError(null);
      const result = analyzeRequest(textToAnalyze, targetType, targetLexicon);
      lastAnalyzedSignatureRef.current = `${targetType}::${textToAnalyze}`;
      setFindings(result.findings);
      setBlockedCount(result.blockedCount);
      setLowMatchWarning(result.lowMatchWarning);
      setQuestions(result.questions);
      setBriefOverrides({});
      setCheckedMap({});
      setCustomChecklistItems([]);
      setHasAnalyzed(true);
      if (switchToHighlights) {
        setIsEditingRaw(false);
      }
      setActiveFindingId(null);
      if (resetTab) {
        setActiveTab('findings');
      }
    },
    []
  );

  // Auto-analyze live as the freelancer pastes or types a request so Confirmed / Unclear / Missing update automatically
  useEffect(() => {
    if (view !== 'freelancer_workspace') return;
    if (!isEditingRaw) return;
    const trimmed = rawText.trim();
    if (!trimmed) {
      lastAnalyzedSignatureRef.current = '';
      setHasAnalyzed(false);
      setFindings([]);
      setBlockedCount(0);
      setLowMatchWarning(null);
      setQuestions([]);
      return;
    }
    const sig = `${projectType}::${rawText}`;
    if (sig === lastAnalyzedSignatureRef.current) return;
    const timer = window.setTimeout(() => {
      runAnalysis(rawText, projectType, lexicon, {
        switchToHighlights: false,
        resetTab: false,
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [rawText, projectType, lexicon, view, isEditingRaw, runAnalysis]);

  // Navigation & Auth Handlers
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'auto' });

  const scrollToSectionNow = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      return true;
    }
    return false;
  }, []);

  // Scroll smoothly to a queued section once the target view finishes mounting
  useEffect(() => {
    if (!pendingSectionId) return;
    if (pendingSectionId !== 'faq' && view !== 'landing') return;
    let cancelled = false;
    let attempts = 0;

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(pendingSectionId);
      if (el && el.getBoundingClientRect().height > 0) {
        scrollToSectionNow(pendingSectionId);
        setPendingSectionId(null);
        return;
      }
      attempts += 1;
      if (attempts < 25) {
        window.setTimeout(tryScroll, 45);
      } else {
        setPendingSectionId(null);
      }
    };

    const timer = window.setTimeout(tryScroll, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [view, pendingSectionId, scrollToSectionNow]);

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'faq' || view === 'landing') {
      if (scrollToSectionNow(sectionId)) {
        setPendingSectionId(null);
        return;
      }
    }
    if (!session) {
      setView('landing');
    }
    setPendingSectionId(sectionId);
  };

  const handleOpenLogin = () => {
    setPendingSectionId(null);
    setView('login');
    scrollToTop();
  };

  const handleCompleteLogin = (nextSession: LoginSession) => {
    setPendingSectionId(null);
    setClientFlagAlert(null);
    setInputError(null);
    setSession(nextSession);
    if (nextSession.role === 'client') {
      setView('client');
    } else {
      setView('freelancer_pick');
    }
    scrollToTop();
  };

  const handleLogout = () => {
    setPendingSectionId(null);
    setClientFlagAlert(null);
    setChatOpenRequest(null);
    setInputError(null);
    setLexiconOpen(false);
    setSession(null);
    setView('landing');
    scrollToTop();
  };

  const handleSwitchRole = () => {
    setPendingSectionId(null);
    setClientFlagAlert(null);
    setInputError(null);
    if (!session) {
      setView('login');
    } else if (session.role === 'client') {
      const nextName =
        session.name === 'Client Workspace' ? 'Freelancer Workspace' : session.name;
      setSession({ ...session, role: 'freelancer', name: nextName });
      setView('freelancer_pick');
    } else {
      const nextName =
        session.name === 'Freelancer Workspace' ? 'Client Workspace' : session.name;
      setSession({ ...session, role: 'client', name: nextName });
      setView('client');
    }
    scrollToTop();
  };

  const handleGoHome = () => {
    setPendingSectionId(null);
    if (session) {
      if (session.role === 'client') {
        setView('client');
      } else {
        setView('freelancer_workspace');
      }
    } else {
      setView('landing');
    }
    scrollToTop();
  };

  const handleSelectFreelancerFormat = (fmt: FreelancerFormat) => {
    setFreelancerFormat(fmt);
    setView('freelancer_workspace');
    scrollToTop();
  };

  const handleTryWorkedExample = () => {
    setProjectType('website');
    setRawText(WORKED_EXAMPLE_TEXT);
    runAnalysis(WORKED_EXAMPLE_TEXT, 'website', lexicon);
  };

  const handleSelectSample = (sample: SampleRequest) => {
    setProjectType(sample.projectType);
    setRawText(sample.text);
    setInputError(null);
    runAnalysis(sample.text, sample.projectType, lexicon, {
      switchToHighlights: true,
      resetTab: true,
    });
  };

  const handleClearWorkspace = () => {
    lastAnalyzedSignatureRef.current = '';
    setRawText('');
    setHasAnalyzed(false);
    setIsEditingRaw(true);
    setInputError(null);
    setFindings([]);
    setBlockedCount(0);
    setLowMatchWarning(null);
    setBriefOverrides({});
    setTeamFields(createEmptyTeamBriefFields());
    setCheckedMap({});
    setCustomChecklistItems([]);
    setQuestions([]);
    setActiveFindingId(null);
    setActiveTab('findings');
  };

  const handleToggleRememberLocal = (enabled: boolean) => {
    if (enabled) {
      const existing = readLocalWorkspace<PersistedWorkspace>();
      if (
        existing &&
        typeof existing.rawText === 'string' &&
        typeof existing.projectType === 'string' &&
        !hasAnalyzed &&
        !rawText.trim()
      ) {
        lastAnalyzedSignatureRef.current = existing.hasAnalyzed
          ? `${existing.projectType}::${existing.rawText}`
          : '';
        setProjectType(existing.projectType);
        setRawText(existing.rawText);
        setHasAnalyzed(Boolean(existing.hasAnalyzed));
        setIsEditingRaw(!existing.hasAnalyzed);
        setFindings(Array.isArray(existing.findings) ? existing.findings : []);
        setBlockedCount(typeof existing.blockedCount === 'number' ? existing.blockedCount : 0);
        setLowMatchWarning(
          typeof existing.lowMatchWarning === 'string' ? existing.lowMatchWarning : null
        );
        setBriefOverrides(existing.briefOverrides ?? {});
        if (existing.teamFields) setTeamFields(existing.teamFields);
        setCheckedMap(existing.checkedMap ?? {});
        setCustomChecklistItems(
          Array.isArray(existing.customChecklistItems) ? existing.customChecklistItems : []
        );
        setQuestions(Array.isArray(existing.questions) ? existing.questions : []);
        if (existing.tone === 'whatsapp' || existing.tone === 'email') {
          setTone(existing.tone);
        }
        if (Array.isArray(existing.lexicon) && existing.lexicon.length > 0) {
          setLexicon(existing.lexicon);
        }
      }
      setRememberLocal(true);
    } else {
      setRememberLocal(false);
      clearLocalWorkspace();
    }
  };

  const handleClearLocalAndWorkspace = () => {
    clearLocalWorkspace();
    setRememberLocal(false);
    handleClearWorkspace();
  };

  // Linked highlighting handlers
  const handleSelectHighlightFromLeft = (findingId: string) => {
    setActiveFindingId(findingId);
    setActiveTab('findings');
  };

  const handleSelectFindingFromRight = (findingId: string) => {
    setActiveFindingId(findingId);
    if (hasAnalyzed && isEditingRaw) {
      setIsEditingRaw(false);
    }
  };

  // Finding mutation handlers
  const handleUpdateFinding = (id: string, patch: Partial<Finding>) => {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
    );
  };

  const handleReclassifyFinding = (id: string, nextStatus: FindingStatus) => {
    setFindings((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const hasValidQuote =
          Boolean(f.quote) &&
          typeof f.startIndex === 'number' &&
          typeof f.endIndex === 'number' &&
          rawText.slice(f.startIndex, f.endIndex) === f.quote;
        return {
          ...f,
          status: nextStatus,
          isManual: !hasValidQuote ? true : f.isManual,
        };
      })
    );
  };

  const handleDismissFinding = (id: string) => {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, dismissed: true } : f))
    );
    if (activeFindingId === id) setActiveFindingId(null);
  };

  const handleRestoreFinding = (id: string) => {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, dismissed: false } : f))
    );
  };

  const handleDeleteFinding = (id: string) => {
    setFindings((prev) => prev.filter((f) => f.id !== id));
    if (activeFindingId === id) setActiveFindingId(null);
  };

  const handleResolveMissing = (id: string, confirmedDetail: string) => {
    setFindings((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status: 'confirmed',
              detail: confirmedDetail,
              isManual: true,
              quote: undefined,
              startIndex: undefined,
              endIndex: undefined,
            }
          : f
      )
    );
  };

  const handleAddManualFinding = (item: {
    status: 'confirmed' | 'unclear';
    category: FindingCategory;
    label: string;
    detail: string;
  }) => {
    const newFinding: Finding = {
      id: `manual-${Date.now()}`,
      status: item.status,
      category: item.category,
      label: item.label,
      detail: item.detail,
      isManual: true,
      dismissed: false,
    };
    setFindings((prev) => {
      // If user adds a manual Confirmed item for a category that had a Missing placeholder, resolve that gap cleanly
      const filtered =
        item.status === 'confirmed'
          ? prev.filter(
              (f) => !(f.status === 'missing' && f.category === item.category)
            )
          : prev;
      return [newFinding, ...filtered];
    });
  };

  // Draft Brief, Team Fields & Checklist edits
  const handleEditBriefField = (key: keyof DraftBriefFields, value: string) => {
    setBriefOverrides((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleEditTeamField = (key: keyof TeamBriefFields, value: string) => {
    setTeamFields((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleToggleChecklistItem = (id: string) => {
    if (id.startsWith('custom-chk-')) {
      setCustomChecklistItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        )
      );
      return;
    }
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleEditChecklistItem = (id: string, value: string) => {
    const target = checklist.find((c) => c.id === id);
    if (target?.fieldKey) {
      handleEditBriefField(target.fieldKey, value);
      return;
    }
    setCustomChecklistItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              value,
              isConfirmed:
                value.trim() !== TO_BE_CONFIRMED && value.trim().length > 0,
            }
          : item
      )
    );
  };

  const handleAddChecklistItem = (label: string, value: string) => {
    const cleanVal = value.trim() || TO_BE_CONFIRMED;
    setCustomChecklistItems((prev) => [
      ...prev,
      {
        id: `custom-chk-${Date.now()}`,
        label,
        value: cleanVal,
        isConfirmed: cleanVal !== TO_BE_CONFIRMED,
        keyFocus: false,
        checked: false,
        isCustom: true,
      },
    ]);
  };

  const handleDeleteChecklistItem = (id: string) => {
    setCustomChecklistItems((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleQuestion = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, enabled: !q.enabled } : q))
    );
  };

  const handleEditQuestion = (id: string, text: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, text } : q))
    );
  };

  // Lexicon handlers
  const handleToggleLexiconTerm = (id: string) => {
    setLexicon((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  const handleAddLexiconTerm = (
    term: string,
    category: LexiconCategory,
    reason: string
  ) => {
    setLexicon((prev) => [
      {
        id: `lex-custom-${Date.now()}`,
        term,
        category,
        reason,
        enabled: true,
        isCustom: true,
      },
      ...prev,
    ]);
  };

  const handleDeleteLexiconTerm = (id: string) => {
    setLexicon((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetLexicon = () => {
    setLexicon(cloneDefaultLexicon());
  };

  const handleApplyLexiconAndRerun = () => {
    setLexiconOpen(false);
    if (rawText.trim()) {
      runAnalysis(rawText, projectType, lexicon);
    }
  };

  const enabledLexiconCount = useMemo(
    () => lexicon.filter((termItem) => termItem.enabled).length,
    [lexicon]
  );

  // Chatbot context aware of current workflow screen
  const chatbotContext: AppScreenContext = useMemo(() => {
    if (view === 'landing') return 'landing';
    if (view === 'login') return 'login';
    if (view === 'client') return 'client';
    if (view === 'freelancer_pick') return 'freelancer_choose';
    return freelancerFormat === 'startup' ? 'freelancer_startup' : 'freelancer_solo';
  }, [view, freelancerFormat]);

  // Active proactive Chatbot flag alert ("Should I help you?") for Client or Freelancer flags
  const freelancerFlagAlert = useMemo(
    () =>
      view === 'freelancer_workspace' && hasAnalyzed
        ? buildFreelancerFlagAlert(findings, lowMatchWarning)
        : null,
    [view, hasAnalyzed, findings, lowMatchWarning]
  );

  const activeFlagAlert: ChatbotFlagAlert | null =
    view === 'client'
      ? clientFlagAlert
      : view === 'freelancer_workspace'
        ? freelancerFlagAlert
        : null;

  const handleAskChatbotWithGuidance = useCallback((message: string) => {
    setChatOpenRequest((prev) => ({
      seq: (prev?.seq ?? 0) + 1,
      message,
    }));
  }, []);

  // Brief passed to Find-a-Freelancer survey (supports Client completed brief OR Freelancer brief)
  const surveyHasBrief =
    view === 'client'
      ? Boolean(clientRequirements.goalAndOverview.trim())
      : hasAnalyzed;
  const surveyBrief: DraftBriefFields =
    view === 'client'
      ? {
          deliverableOverview:
            clientRequirements.projectTitle.trim() ||
            clientRequirements.goalAndOverview.trim() ||
            TO_BE_CONFIRMED,
          pagesScope: clientRequirements.pagesAndScope.trim() || TO_BE_CONFIRMED,
          features: clientRequirements.coreFeatures.trim() || TO_BE_CONFIRMED,
          contentOwnership: clientRequirements.contentOwner.trim() || TO_BE_CONFIRMED,
          deadline: clientRequirements.targetDeadline.trim() || TO_BE_CONFIRMED,
          budget: clientRequirements.budgetRange.trim() || TO_BE_CONFIRMED,
          revisions: TO_BE_CONFIRMED,
          hostingConstraints:
            clientRequirements.hostingAndConstraints.trim() || TO_BE_CONFIRMED,
          definitionOfDone: TO_BE_CONFIRMED,
        }
      : brief;

  // Compute active freelancer 4-step workflow stage
  const freelancerStepIndex = !hasAnalyzed
    ? 0
    : activeTab === 'findings'
      ? 1
      : activeTab === 'brief'
        ? 2
        : 3;

  const pageTransition = prefersReducedMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const },
        },
        exit: {
          opacity: 0,
          y: -8,
          transition: { duration: 0.14, ease: [0.4, 0, 1, 1] as const },
        },
      };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#0F2138]">
      <Header
        session={session}
        onGoHome={handleGoHome}
        onNavigateSection={handleNavigateSection}
        onOpenLogin={handleOpenLogin}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onOpenLexicon={() => setLexiconOpen(true)}
      />

      <main>
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            if (pendingSectionId) {
              window.requestAnimationFrame(() => {
                if (scrollToSectionNow(pendingSectionId)) {
                  setPendingSectionId(null);
                }
              });
            }
          }}
        >
          {/* 1. PUBLIC LANDING PAGE (NO Workspace shown before Login!) */}
          {view === 'landing' && (
            <motion.div
              key="view-landing"
              {...pageTransition}
            >
              <HeroSection onOpenLogin={handleOpenLogin} />
              <HonestyProofSection onOpenLogin={handleOpenLogin} />
              <div ref={surveyRef}>
                <FreelancerSurveySection
                  hasBrief={false}
                  workspaceProjectType={projectType}
                  brief={brief}
                  questions={questions}
                  tone={tone}
                />
              </div>
            </motion.div>
          )}

          {/* 2. UNIFIED LOGIN PAGE (One Login button -> Client login OR Freelancer login) */}
          {view === 'login' && (
            <motion.div
              key="view-login"
              {...pageTransition}
            >
              <LoginScreen
                onCompleteLogin={handleCompleteLogin}
                onBackHome={() => setView('landing')}
              />
            </motion.div>
          )}

          {/* 3. CLIENT WORKFLOW (Requirements box 6 fields -> Missing-info check -> Brief complete) */}
          {view === 'client' && session && (
            <motion.div
              key="view-client"
              {...pageTransition}
            >
              <ClientWorkflowView
                userName={session.name}
                lexicon={lexicon}
                requirements={clientRequirements}
                onChangeRequirements={setClientRequirements}
                onSwitchToFreelancer={handleSwitchRole}
                onGoToFindFreelancer={() =>
                  surveyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                onFlagAlertChange={setClientFlagAlert}
                onAskChatbot={handleAskChatbotWithGuidance}
              />
              <div ref={surveyRef}>
                <FreelancerSurveySection
                  hasBrief={surveyHasBrief}
                  workspaceProjectType={clientRequirements.projectType}
                  brief={surveyBrief}
                  questions={[]}
                  tone={tone}
                />
              </div>
            </motion.div>
          )}

          {/* 4. FREELANCER FORMAT PICKER (Solo freelancer Standard brief vs Small startup Team brief format) */}
          {view === 'freelancer_pick' && session && (
            <motion.div
              key="view-freelancer-pick"
              {...pageTransition}
            >
              <FreelancerFormatPicker
                userName={session.name}
                onSelectFormat={handleSelectFreelancerFormat}
                onSwitchToClient={handleSwitchRole}
              />
            </motion.div>
          )}

          {/* 5. FREELANCER WORKSPACE (4-step workflow strip + Split-pane Source & Review) */}
          {view === 'freelancer_workspace' && session && (
            <motion.section
              key="view-freelancer-workspace"
              id="workspace"
              aria-label="Freelancer BriefReady Workspace"
              {...pageTransition}
              className="no-print py-8 sm:py-12"
            >
              <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
                {/* Role & Format Header + 4-step Freelancer Workflow Bar */}
                <div className="mb-7 space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#C84B1D]">
                        {t.workspacePathPrefix} {session.name}
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0F2138] sm:text-3xl">
                        {freelancerFormat === 'startup'
                          ? t.workspaceStartupTitle
                          : t.workspaceSoloTitle}
                      </h1>
                    </div>

                    {/* Quick switcher between Solo freelancer & Small startup with spring pill */}
                    <div
                      role="group"
                      aria-label="Freelancer brief format"
                      className="flex w-full max-w-full flex-wrap items-center gap-1 rounded-[20px] border border-[#0F2138]/12 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-nowrap sm:rounded-full"
                    >
                      <button
                        type="button"
                        aria-pressed={freelancerFormat === 'solo'}
                        onClick={() => setFreelancerFormat('solo')}
                        className={`relative flex-1 sm:flex-none rounded-full px-3.5 py-1.5 text-center text-xs font-medium transition-colors cursor-pointer sm:whitespace-nowrap ${
                          freelancerFormat === 'solo'
                            ? 'text-white'
                            : 'text-[#4A5A6E] hover:text-[#0F2138]'
                        }`}
                      >
                        {freelancerFormat === 'solo' && (
                          <motion.span
                            layoutId="ws-format-toggle"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 rounded-full bg-[#0F2138]"
                          />
                        )}
                        <span className="relative z-10">{t.workspaceSoloPill}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={freelancerFormat === 'startup'}
                        onClick={() => setFreelancerFormat('startup')}
                        className={`relative flex-1 sm:flex-none rounded-full px-3.5 py-1.5 text-center text-xs font-medium transition-colors cursor-pointer sm:whitespace-nowrap ${
                          freelancerFormat === 'startup'
                            ? 'text-white'
                            : 'text-[#4A5A6E] hover:text-[#0F2138]'
                        }`}
                      >
                        {freelancerFormat === 'startup' && (
                          <motion.span
                            layoutId="ws-format-toggle"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 rounded-full bg-[#C84B1D]"
                          />
                        )}
                        <span className="relative z-10">{t.workspaceStartupPill}</span>
                      </button>
                    </div>
                  </div>

                  {/* Compact 1-row workspace progress bar + quick jump to first-time guide */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="grid flex-1 grid-cols-2 gap-2 lg:grid-cols-4">
                      {[
                        {
                          num: '01',
                          title: t.wsStep1Title,
                          sub: t.wsStep1Sub,
                          onClick: () => {
                            setIsEditingRaw(true);
                            window.setTimeout(() => {
                              document.getElementById('client-request-textarea')?.focus();
                            }, 60);
                          },
                        },
                        {
                          num: '02',
                          title: t.wsStep2Title,
                          sub: t.wsStep2Sub,
                          onClick: () => hasAnalyzed && setActiveTab('findings'),
                        },
                        {
                          num: '03',
                          title: t.wsStep3Title,
                          sub: t.wsStep3Sub,
                          onClick: () => hasAnalyzed && setActiveTab('brief'),
                        },
                        {
                          num: '04',
                          title: t.wsStep4Title,
                          sub: t.wsStep4Sub,
                          onClick: () => hasAnalyzed && setActiveTab('questions'),
                        },
                      ].map((item, idx) => {
                        const active = freelancerStepIndex === idx;
                        const clickable = idx === 0 || hasAnalyzed;
                        return (
                          <motion.button
                            key={item.num}
                            type="button"
                            disabled={!clickable}
                            onClick={item.onClick}
                            whileHover={
                              !clickable || prefersReducedMotion ? undefined : { y: -1.5 }
                            }
                            whileTap={
                              !clickable || prefersReducedMotion ? undefined : { scale: 0.985 }
                            }
                            className={`relative flex items-center gap-2.5 rounded-[16px] border px-3.5 py-2.5 text-left transition-colors ${
                              active
                                ? 'border-[#C84B1D] bg-[#FDF6F1]'
                                : 'border-[#0F2138]/10 bg-white'
                            } ${
                              clickable
                                ? 'cursor-pointer hover:border-[#C84B1D]/45'
                                : 'opacity-65 cursor-not-allowed'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="ws-step-ring"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 rounded-[16px] ring-2 ring-[#C84B1D]/30"
                              />
                            )}
                            <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FCF0E8] font-mono text-[11px] font-semibold text-[#C84B1D]">
                              {item.num}
                            </span>
                            <div className="relative z-10 min-w-0">
                              <p className="text-xs font-semibold text-[#0F2138] truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[#4A5A6E] truncate">
                                {item.sub}
                              </p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Split-Pane Workspace */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-5 lg:sticky lg:top-20">
                    <SourcePane
                      projectType={projectType}
                      onProjectTypeChange={(pt) => {
                        setProjectType(pt);
                        if (hasAnalyzed && rawText.trim()) {
                          runAnalysis(rawText, pt, lexicon);
                        }
                      }}
                      rawText={rawText}
                      onRawTextChange={(val) => {
                        setRawText(val);
                        if (inputError) setInputError(null);
                      }}
                      hasAnalyzed={hasAnalyzed}
                      isEditingRaw={isEditingRaw}
                      onToggleEditRaw={setIsEditingRaw}
                      findings={findings}
                      activeFindingId={activeFindingId}
                      onSelectHighlight={handleSelectHighlightFromLeft}
                      onAnalyze={() => runAnalysis(rawText, projectType, lexicon)}
                      onClearWorkspace={handleClearWorkspace}
                      onSelectSample={handleSelectSample}
                      onOpenLexicon={() => setLexiconOpen(true)}
                      enabledLexiconCount={enabledLexiconCount}
                      inputError={inputError}
                      rememberLocal={rememberLocal}
                      onToggleRememberLocal={handleToggleRememberLocal}
                      onClearLocalAndWorkspace={handleClearLocalAndWorkspace}
                    />
                  </div>

                  <div className="lg:col-span-7">
                    <ReviewPane
                      hasAnalyzed={hasAnalyzed}
                      projectType={projectType}
                      freelancerFormat={freelancerFormat}
                      activeTab={activeTab}
                      onTabChange={setActiveTab}
                      findings={findings}
                      integrity={integrity}
                      lowMatchWarning={lowMatchWarning}
                      activeFindingId={activeFindingId}
                      onSelectFinding={handleSelectFindingFromRight}
                      onUpdateFinding={handleUpdateFinding}
                      onReclassifyFinding={handleReclassifyFinding}
                      onDismissFinding={handleDismissFinding}
                      onRestoreFinding={handleRestoreFinding}
                      onDeleteFinding={handleDeleteFinding}
                      onResolveMissing={handleResolveMissing}
                      onAddManualFinding={handleAddManualFinding}
                      brief={brief}
                      onEditBriefField={handleEditBriefField}
                      teamFields={teamFields}
                      onEditTeamField={handleEditTeamField}
                      checklist={checklist}
                      onToggleChecklistItem={handleToggleChecklistItem}
                      onEditChecklistItem={handleEditChecklistItem}
                      onAddChecklistItem={handleAddChecklistItem}
                      onDeleteChecklistItem={handleDeleteChecklistItem}
                      questions={questions}
                      tone={tone}
                      onToneChange={setTone}
                      onToggleQuestion={handleToggleQuestion}
                      onEditQuestion={handleEditQuestion}
                      onLoadWorkedExample={handleTryWorkedExample}
                    />
                  </div>
                </div>

                {/* First-time freelancer 4-step editorial guide blocks placed cleanly below the workspace */}
                <FreelancerStepBlocks
                  activeStepIndex={freelancerStepIndex}
                  hasAnalyzed={hasAnalyzed}
                  onSelectStep={(idx) => {
                    if (idx === 0) {
                      setIsEditingRaw(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      window.setTimeout(() => {
                        document.getElementById('client-request-textarea')?.focus();
                      }, 220);
                    } else if (idx === 1 && hasAnalyzed) {
                      setActiveTab('findings');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else if (idx === 2 && hasAnalyzed) {
                      setActiveTab('brief');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else if (idx === 3 && hasAnalyzed) {
                      setActiveTab('questions');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ON EVERY SCREEN: FAQ at page bottom */}
        <FaqSection />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[#0F2138]/10 bg-[#F9F8F6] py-10">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-display text-lg font-semibold text-[#0F2138]">
                BriefReady
              </span>
              <p className="mt-1 text-xs text-[#4A5A6E]">{t.footerTagline}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5A6E]">
              {!session && (
                <button
                  type="button"
                  onClick={handleOpenLogin}
                  className="hover:text-[#0F2138] cursor-pointer"
                >
                  {t.navLogin}
                </button>
              )}
              <a href="#faq" className="hover:text-[#0F2138]">
                {t.navFaq}
              </a>
              <button
                type="button"
                onClick={() => setLexiconOpen(true)}
                className="hover:text-[#0F2138] cursor-pointer"
              >
                {t.navLexicon}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ON EVERY SCREEN: Chatbot corner button + proactive "Should I help you?" flag popup */}
      <ChatbotWidget
        context={chatbotContext}
        flagAlert={activeFlagAlert}
        openRequest={chatOpenRequest}
      />

      {/* Vague-Term Lexicon Drawer */}
      <LexiconDrawer
        open={lexiconOpen}
        onClose={() => setLexiconOpen(false)}
        lexicon={lexicon}
        onToggleTerm={handleToggleLexiconTerm}
        onAddTerm={handleAddLexiconTerm}
        onDeleteTerm={handleDeleteLexiconTerm}
        onResetLexicon={handleResetLexicon}
        onApplyAndRerun={handleApplyLexiconAndRerun}
      />

      {/* Print-only clean sheet */}
      <PrintSheet
        mode={view === 'client' ? 'client' : 'freelancer'}
        clientRequirements={clientRequirements}
        hasAnalyzed={hasAnalyzed}
        projectType={projectType}
        freelancerFormat={freelancerFormat}
        brief={brief}
        teamFields={teamFields}
        checklist={checklist}
        questions={questions}
        tone={tone}
      />
    </div>
  );
}

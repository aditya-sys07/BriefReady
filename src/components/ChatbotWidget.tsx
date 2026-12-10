import { AlertTriangle, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  answerBriefReadyQuestion,
  AppScreenContext,
  CHATBOT_QUICK_PROMPTS,
  ChatbotFlagAlert,
  ChatMessage,
  FREELANCER_QUICK_PROMPTS,
} from '../engine/chatbot';
import { useLanguage } from '../i18n/LanguageContext';

interface ChatbotWidgetProps {
  context: AppScreenContext;
  flagAlert?: ChatbotFlagAlert | null;
  openRequest?: { seq: number; message?: string } | null;
}

export function ChatbotWidget({
  context,
  flagAlert = null,
  openRequest = null,
}: ChatbotWidgetProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [dismissedAlertId, setDismissedAlertId] = useState<string | null>(null);
  const [lastInjectedAlertId, setLastInjectedAlertId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! Ask me any question about BriefReady — Client vs Freelancer login, how to write the 6 mandatory fields, Solo vs Startup brief formats, or why a phrase was flagged.',
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const msgSeqRef = useRef(1);
  const flagAlertRef = useRef<ChatbotFlagAlert | null>(flagAlert);

  useEffect(() => {
    flagAlertRef.current = flagAlert;
  }, [flagAlert]);

  const nextMsgId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  // Reset dismissed state once all active flags are cleared, so a new flag pops up fresh
  useEffect(() => {
    if (!flagAlert) {
      setDismissedAlertId(null);
      setLastInjectedAlertId(null);
    }
  }, [flagAlert]);

  // Allow inline "Ask Chatbot" buttons to open the chat with a specific guidance message
  useEffect(() => {
    if (!openRequest) return;
    setOpen(true);
    if (openRequest.message) {
      const guidanceText = openRequest.message;
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId('flag-help'),
          sender: 'bot',
          text: guidanceText,
        },
      ]);
      const currentAlert = flagAlertRef.current;
      if (currentAlert) {
        setLastInjectedAlertId(currentAlert.id);
        setDismissedAlertId(currentAlert.id);
      }
    }
  }, [openRequest]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const showProactivePopup =
    Boolean(flagAlert) && !open && dismissedAlertId !== flagAlert?.id;

  const handleAcceptFlagHelp = () => {
    if (!flagAlert) {
      setOpen(true);
      return;
    }
    setOpen(true);
    setDismissedAlertId(flagAlert.id);
    if (lastInjectedAlertId !== flagAlert.id) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextMsgId('u-help'),
          sender: 'user',
          text: 'Yes, help me fix what was flagged.',
        },
        {
          id: nextMsgId('b-help'),
          sender: 'bot',
          text: flagAlert.guidance,
        },
      ]);
      setLastInjectedAlertId(flagAlert.id);
    }
  };

  const handleDismissPopup = () => {
    if (flagAlert) {
      setDismissedAlertId(flagAlert.id);
    }
  };

  const submitQuestion = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const reply = answerBriefReadyQuestion(clean, context);
    setMessages((prev) => [
      ...prev,
      { id: nextMsgId('u'), sender: 'user', text: clean },
      { id: nextMsgId('b'), sender: 'bot', text: reply },
    ]);
    setInput('');
  };

  const handleReset = () => {
    setLastInjectedAlertId(null);
    setMessages([
      {
        id: nextMsgId('welcome'),
        sender: 'bot',
        text: answerBriefReadyQuestion('hello', context),
      },
    ]);
  };

  const isFreelancerContext =
    context === 'freelancer_choose' ||
    context === 'freelancer_solo' ||
    context === 'freelancer_startup';

  const activeQuickPrompts =
    flagAlert && flagAlert.quickPrompts.length > 0
      ? flagAlert.quickPrompts
      : isFreelancerContext
        ? FREELANCER_QUICK_PROMPTS
        : CHATBOT_QUICK_PROMPTS;

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Proactive "Should I help you?" popup when any field/quote gets flagged */}
      <AnimatePresence>
        {showProactivePopup && flagAlert && (
          <motion.div
            key={flagAlert.id}
            role="status"
            aria-live="polite"
            data-testid="chatbot-flag-popup"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="mb-3 w-[min(320px,calc(100vw-2.5rem))] origin-bottom-right rounded-[20px] border border-[#C84B1D]/30 bg-white p-4 shadow-[0_18px_46px_-18px_rgba(15,33,56,0.28)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCF0E8] text-[#C84B1D]">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="font-display text-sm font-semibold text-[#0F2138]">
                  {t.chatShouldHelp}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismissPopup}
                aria-label="Dismiss help offer"
                className="rounded-full p-1 text-[#4A5A6E] hover:bg-[#F9F8F6] hover:text-[#0F2138] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A5A6E]">
              {flagAlert.summary} I can show you exactly what to write so it passes cleanly.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={handleAcceptFlagHelp}
                className="flex-1 rounded-full bg-[#C84B1D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#AE3E15] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.chatYesHelp}
              </motion.button>
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={handleDismissPopup}
                className="rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.chatNotNow}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Chat Dialog */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-dialog"
            role="dialog"
            aria-label="BriefReady Q&A Assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="mb-3 flex h-[470px] w-[min(370px,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-[24px] border border-[#0F2138]/12 bg-white shadow-[0_20px_54px_-20px_rgba(15,33,56,0.28)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-[#0F2138]/10 bg-[#F9F8F6] px-4 py-3.5">
              <div>
                <p className="font-display text-base font-semibold text-[#0F2138]">
                  {t.chatTitle}
                </p>
                <p className="text-[11px] text-[#4A5A6E]">{t.chatSub}</p>
              </div>
              <div className="flex items-center gap-1">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.9, rotate: -90 }}
                  onClick={handleReset}
                  aria-label="Reset chat"
                  className="rounded-full p-1.5 text-[#4A5A6E] hover:bg-white hover:text-[#0F2138] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                  onClick={() => setOpen(false)}
                  aria-label="Close help assistant"
                  className="rounded-full p-1.5 text-[#4A5A6E] hover:bg-white hover:text-[#0F2138] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-white"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className={`whitespace-pre-line rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'ml-6 bg-[#0F2138] text-white'
                      : 'mr-4 border border-[#0F2138]/10 bg-[#F9F8F6] text-[#0F2138]'
                  }`}
                >
                  {msg.text}
                </motion.div>
              ))}

              {/* Quick question chips */}
              <div className="pt-2">
                <p className="text-[11px] font-medium text-[#4A5A6E] mb-1.5">
                  {flagAlert ? 'Suggested help for flagged items' : 'Common questions'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeQuickPrompts.map((prompt) => (
                    <motion.button
                      key={prompt}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      onClick={() => submitQuestion(prompt)}
                      className="rounded-full border border-[#0F2138]/12 bg-white px-2.5 py-1 text-left text-[11px] font-medium text-[#0F2138] hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/55 cursor-pointer"
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[#0F2138]/10 bg-[#F9F8F6] p-3"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.chatPlaceholder}
                aria-label="Ask BriefReady a question"
                className="flex-1 rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-2 text-xs text-[#0F2138] placeholder:text-[#4A5A6E]/70 focus:border-[#C84B1D]"
              />
              <motion.button
                type="submit"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                aria-label="Send question"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C84B1D] text-white hover:bg-[#AE3E15] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corner toggle button */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close BriefReady Help' : 'Open BriefReady Help Chatbot'}
        whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
        className="relative inline-flex items-center gap-2 rounded-full bg-[#0F2138] px-4 py-3 text-xs font-medium text-white shadow-[0_10px_28px_-10px_rgba(15,33,56,0.45)] transition-colors hover:bg-[#1E334D] cursor-pointer whitespace-nowrap"
      >
        {!open && flagAlert && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#F9F8F6] bg-[#C84B1D]"
          />
        )}
        {open ? (
          <>
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{t.chatCloseBtn}</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-4 w-4 text-[#FCF0E8]" aria-hidden="true" />
            <span>{t.chatAskBtn}</span>
          </>
        )}
      </motion.button>
    </div>
  );
}

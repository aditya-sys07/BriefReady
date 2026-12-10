import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LoginSession } from './LoginScreen';

interface HeaderProps {
  session: LoginSession | null;
  onGoHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onSwitchRole: () => void;
  onOpenLexicon: () => void;
  onOpenHonestyAudit?: () => void;
}

export function Header({
  session,
  onGoHome,
  onNavigateSection,
  onOpenLogin,
  onLogout,
  onSwitchRole,
  onOpenLexicon,
  onOpenHonestyAudit,
}: HeaderProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-[#F9F8F6]/90 backdrop-blur-sm border-b border-[#0F2138]/8">
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#0F766E] via-[#C84B1D] to-[#0F2138]"
        />
      )}
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 sm:gap-8 sm:px-8">
        {/* Zone 1: Single clean wordmark */}
        <motion.button
          type="button"
          onClick={onGoHome}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          className="font-display text-xl font-semibold tracking-tight text-[#0F2138] whitespace-nowrap shrink-0 cursor-pointer"
        >
          BriefReady
        </motion.button>

        {/* Zone 2: Concise single-line text nav links aligned right next to language switcher */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex md:ml-auto items-center gap-6 lg:gap-7 text-sm font-medium text-[#4A5A6E]"
        >
          {!session ? (
            <>
              <a
                href="#how-it-works"
                onClick={(e) => handleAnchorClick(e, 'how-it-works')}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0"
              >
                {t.navHowItWorks}
              </a>
              <a
                href="#honesty-proof"
                onClick={(e) => handleAnchorClick(e, 'honesty-proof')}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0"
              >
                {t.navHonestyProof}
              </a>
              <a
                href="#find-freelancer"
                onClick={(e) => handleAnchorClick(e, 'find-freelancer')}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0"
              >
                {t.navFindFreelancer}
              </a>
              <a
                href="#faq"
                onClick={(e) => handleAnchorClick(e, 'faq')}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0"
              >
                {t.navFaq}
              </a>
            </>
          ) : (
            <>
              <span className="text-[#0F2138] whitespace-nowrap shrink-0">
                {session.role === 'client' ? t.navClientBrief : t.navFreelancerWorkspace}
              </span>
              {session.role === 'freelancer' && (
                <button
                  type="button"
                  onClick={onOpenLexicon}
                  className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.navLexicon}
                </button>
              )}
              {onOpenHonestyAudit && (
                <button
                  type="button"
                  onClick={onOpenHonestyAudit}
                  className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.navHonestyProof}
                </button>
              )}
              <button
                type="button"
                onClick={onSwitchRole}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.navSwitchRole}
              </button>
              <a
                href="#faq"
                onClick={(e) => handleAnchorClick(e, 'faq')}
                className="hover:text-[#0F2138] transition-colors whitespace-nowrap shrink-0"
              >
                {t.navFaq}
              </a>
            </>
          )}
        </nav>

        {/* Zone 3: Language selector + Primary Login/Logout action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <LanguageSwitcher />
          {!session ? (
            <motion.button
              type="button"
              onClick={onOpenLogin}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="rounded-full bg-[#C84B1D] px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-[#AE3E15] cursor-pointer whitespace-nowrap shrink-0 sm:px-6 sm:py-2.5"
            >
              {t.navLogin}
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={onLogout}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="rounded-full border border-[#0F2138]/15 bg-white px-4 py-2 text-sm font-medium text-[#0F2138] transition-colors hover:bg-[#FCF0E8] hover:border-[#C84B1D]/30 cursor-pointer whitespace-nowrap shrink-0 sm:px-5"
            >
              {t.navLogout}
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}

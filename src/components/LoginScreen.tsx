import { ArrowLeft, ArrowRight, Briefcase, FileCheck2, Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export type UserRole = 'client' | 'freelancer';

export interface LoginSession {
  role: UserRole;
  name: string;
  email: string;
}

interface LoginScreenProps {
  onCompleteLogin: (session: LoginSession) => void;
  onBackHome: () => void;
}

export function LoginScreen({ onCompleteLogin, onBackHome }: LoginScreenProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [selectedRole, setSelectedRole] = useState<UserRole>('freelancer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address, or leave it blank for quick guest access.');
      return;
    }
    setError(null);
    onCompleteLogin({
      role: selectedRole,
      name:
        name.trim() ||
        (selectedRole === 'client' ? 'Client Workspace' : 'Freelancer Workspace'),
      email: trimmedEmail,
    });
  };

  return (
    <section
      aria-labelledby="login-heading"
      className="no-print relative overflow-hidden py-12 sm:py-16"
    >
      {/* Subtle animated ambient aura */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="br-aurora-blob br-aurora-blob-a -top-24 -right-24 opacity-45" />
          <div className="br-aurora-blob br-aurora-blob-b -bottom-24 -left-24 opacity-40" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[920px] px-5 sm:px-8">
        <motion.button
          type="button"
          onClick={onBackHome}
          initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          whileHover={prefersReducedMotion ? undefined : { x: -3 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5A6E] hover:text-[#0F2138] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.loginBackHome}</span>
        </motion.button>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 rounded-[28px] border border-[#0F2138]/10 bg-white/95 backdrop-blur-xs p-6 shadow-[0_18px_50px_-24px_rgba(15,33,56,0.18)] sm:p-10"
        >
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="text-xs font-medium text-[#0F766E]"
          >
            {t.loginKicker}
          </motion.p>
          <motion.h1
            id="login-heading"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-2 font-display text-3xl font-medium tracking-tight text-[#0F2138] sm:text-4xl [text-wrap:balance]"
          >
            {t.loginTitle}
          </motion.h1>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A5A6E]"
          >
            {t.loginSubtitle}
          </motion.p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-7">
            {/* Role Cards: Client login (sage) vs Freelancer login (peach) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <motion.button
                type="button"
                data-cursor-theme="green"
                aria-pressed={selectedRole === 'client'}
                onClick={() => setSelectedRole('client')}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className={`group relative flex flex-col justify-between rounded-[22px] border p-6 text-left transition-colors cursor-pointer ${
                  selectedRole === 'client'
                    ? 'border-[#0F766E] bg-[#EAF2EC]/75 shadow-[0_12px_28px_-14px_rgba(15,118,110,0.3)]'
                    : 'border-[#0F2138]/12 bg-[#F9F8F6] hover:border-[#0F766E]/40 hover:bg-[#EAF2EC]/35'
                }`}
              >
                {selectedRole === 'client' && (
                  <motion.span
                    layoutId="login-role-ring"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[22px] ring-2 ring-[#0F766E]/45"
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <motion.span
                      animate={
                        selectedRole === 'client' && !prefersReducedMotion
                          ? { scale: [1, 1.12, 1], rotate: [0, -6, 0] }
                          : { scale: 1, rotate: 0 }
                      }
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0F766E] shadow-xs"
                    >
                      <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                    <span className="text-xs font-semibold text-[#0F766E]">
                      {selectedRole === 'client' ? t.loginSelected : t.loginClientPath}
                    </span>
                  </div>
                  <span className="mt-4 block font-display text-xl font-medium text-[#0F2138]">
                    {t.loginClientTitle}
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A5A6E]">
                    {t.loginClientDesc}
                  </p>
                </div>
                <p className="relative z-10 mt-4 pt-3 border-t border-[#0F2138]/8 text-[11px] font-medium text-[#0F766E]">
                  {t.clientStep1Title} → {t.clientStep2Title} → {t.clientStep3Title}
                </p>
              </motion.button>

              <motion.button
                type="button"
                data-cursor-theme="orange"
                aria-pressed={selectedRole === 'freelancer'}
                onClick={() => setSelectedRole('freelancer')}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className={`group relative flex flex-col justify-between rounded-[22px] border p-6 text-left transition-colors cursor-pointer ${
                  selectedRole === 'freelancer'
                    ? 'border-[#C84B1D] bg-[#FCF0E8]/85 shadow-[0_12px_28px_-14px_rgba(200,75,29,0.28)]'
                    : 'border-[#0F2138]/12 bg-[#F9F8F6] hover:border-[#C84B1D]/40 hover:bg-[#FCF0E8]/40'
                }`}
              >
                {selectedRole === 'freelancer' && (
                  <motion.span
                    layoutId="login-role-ring"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[22px] ring-2 ring-[#C84B1D]/45"
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <motion.span
                      animate={
                        selectedRole === 'freelancer' && !prefersReducedMotion
                          ? { scale: [1, 1.12, 1], rotate: [0, 6, 0] }
                          : { scale: 1, rotate: 0 }
                      }
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#C84B1D] shadow-xs"
                    >
                      <Briefcase className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                    <span className="text-xs font-semibold text-[#C84B1D]">
                      {selectedRole === 'freelancer' ? t.loginSelected : t.loginFreelancerPath}
                    </span>
                  </div>
                  <span className="mt-4 block font-display text-xl font-medium text-[#0F2138]">
                    {t.loginFreelancerTitle}
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A5A6E]">
                    {t.loginFreelancerDesc}
                  </p>
                </div>
                <p className="relative z-10 mt-4 pt-3 border-t border-[#0F2138]/8 text-[11px] font-medium text-[#C84B1D]">
                  {t.formatSoloTitle} / {t.formatStartupTitle} → {t.wsStep1Title} → {t.wsStep4Title}
                </p>
              </motion.button>
            </div>

            {/* Optional lightweight workspace identity inputs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28 }}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-xs font-medium text-[#4A5A6E] mb-1.5"
                >
                  {t.loginNameLabel}
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aditi Sharma"
                  className="w-full rounded-[14px] border border-[#0F2138]/15 bg-[#F9F8F6] px-4 py-2.5 text-sm text-[#0F2138] transition-colors focus:border-[#0F2138] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#4A5A6E] mb-1.5"
                >
                  {t.loginEmailLabel}
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="you@studio.com"
                  className="w-full rounded-[14px] border border-[#0F2138]/15 bg-[#F9F8F6] px-4 py-2.5 text-sm text-[#0F2138] transition-colors focus:border-[#0F2138] focus:bg-white"
                />
              </div>
            </motion.div>

            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-[12px] bg-[#FCF0E8] px-3.5 py-2 text-xs font-medium text-[#C84B1D]"
              >
                {error}
              </motion.p>
            )}

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.34 }}
              className="flex flex-wrap items-center justify-between gap-4 border-t border-[#0F2138]/8 pt-6"
            >
              <p className="inline-flex items-center gap-1.5 text-xs text-[#4A5A6E]">
                <Lock className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>{t.loginBrowserOnly}</span>
              </p>
              <motion.button
                type="submit"
                data-cursor-theme={selectedRole === 'client' ? 'green' : 'orange'}
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                className={`br-cta-shimmer group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-7 py-3 text-sm font-medium text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
                  selectedRole === 'client'
                    ? 'bg-[#0F766E] hover:bg-[#0B5E57]'
                    : 'bg-[#C84B1D] hover:bg-[#AE3E15]'
                }`}
              >
                <span className="relative z-10">
                  {selectedRole === 'client'
                    ? t.loginContinueClient
                    : t.loginContinueFreelancer}
                </span>
                <ArrowRight
                  className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}

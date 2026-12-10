import { ArrowRight, Building2, User } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FreelancerFormat } from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';

interface FreelancerFormatPickerProps {
  userName: string;
  onSelectFormat: (format: FreelancerFormat) => void;
  onSwitchToClient: () => void;
}

export function FreelancerFormatPicker({
  userName,
  onSelectFormat,
  onSwitchToClient,
}: FreelancerFormatPickerProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="freelancer-format-heading"
      className="no-print relative overflow-hidden py-12 sm:py-16"
    >
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="br-aurora-blob br-aurora-blob-a -top-24 left-1/3 opacity-40" />
          <div className="br-aurora-blob br-aurora-blob-b -bottom-24 right-1/4 opacity-35" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[920px] px-5 sm:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-xs font-medium text-[#C84B1D]">
            {t.formatKicker} {userName}
          </p>
          <motion.button
            type="button"
            data-cursor-theme="green"
            onClick={onSwitchToClient}
            whileHover={prefersReducedMotion ? undefined : { x: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            className="text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] transition-colors cursor-pointer"
          >
            {t.formatSwitchToClient}
          </motion.button>
        </motion.div>

        <motion.h1
          id="freelancer-format-heading"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 font-display text-3xl font-medium tracking-tight text-[#0F2138] sm:text-4xl [text-wrap:balance]"
        >
          {t.formatTitle}
        </motion.h1>
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A5A6E]"
        >
          {t.formatSubtitle}
        </motion.p>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Solo freelancer -> Standard brief */}
          <motion.button
            type="button"
            onClick={() => onSelectFormat('solo')}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.52, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            whileHover={prefersReducedMotion ? undefined : { y: -6, scale: 1.015 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#0F2138]/12 bg-white p-7 text-left shadow-[0_14px_38px_-22px_rgba(15,33,56,0.16)] transition-colors hover:border-[#C84B1D]/50 hover:bg-[#FCF0E8]/35 cursor-pointer"
          >
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF0E8] text-[#C84B1D] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-5 block font-display text-2xl font-medium text-[#0F2138]">
                {t.formatSoloTitle}
              </span>
              <p className="mt-1 text-xs font-semibold text-[#C84B1D]">
                {t.formatSoloSub}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5A6E]">
                {t.formatSoloDesc}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2138] group-hover:text-[#C84B1D] transition-colors">
              <span>{t.formatSoloCta}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </span>
          </motion.button>

          {/* Small startup -> Team brief format */}
          <motion.button
            type="button"
            onClick={() => onSelectFormat('startup')}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.52, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            whileHover={prefersReducedMotion ? undefined : { y: -6, scale: 1.015 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#0F2138]/12 bg-white p-7 text-left shadow-[0_14px_38px_-22px_rgba(15,33,56,0.16)] transition-colors hover:border-[#C84B1D]/50 hover:bg-[#FCF0E8]/35 cursor-pointer"
          >
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FCF0E8] text-[#C84B1D] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-5 block font-display text-2xl font-medium text-[#0F2138]">
                {t.formatStartupTitle}
              </span>
              <p className="mt-1 text-xs font-semibold text-[#C84B1D]">
                {t.formatStartupSub}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5A6E]">
                {t.formatStartupDesc}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2138] group-hover:text-[#C84B1D] transition-colors">
              <span>{t.formatStartupCta}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}

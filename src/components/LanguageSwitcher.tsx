import { Check, ChevronDown, Globe } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <motion.button
        type="button"
        data-testid="language-switcher-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.languageLabel}: ${activeOption.englishName}`}
        onClick={() => setOpen((prev) => !prev)}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/14 bg-white px-3 py-2 text-xs font-medium text-[#0F2138] shadow-2xs transition-colors hover:border-[#0F2138]/30 hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap shrink-0"
      >
        <Globe className="h-3.5 w-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
        <span className="font-mono text-[11px] font-semibold">
          {activeOption.shortLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#4A5A6E] transition-transform duration-200 shrink-0 ${
            open ? 'rotate-180 text-[#C84B1D]' : ''
          }`}
          aria-hidden="true"
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={t.languageLabel}
            data-testid="language-switcher-menu"
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion ? undefined : { opacity: 0, y: -6, scale: 0.96 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="absolute right-0 mt-2 w-52 origin-top-right overflow-hidden rounded-[20px] border border-[#0F2138]/12 bg-white p-1.5 shadow-[0_18px_46px_-18px_rgba(15,33,56,0.28)] z-50"
          >
            {SUPPORTED_LANGUAGES.map((opt) => {
              const selected = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-testid={`lang-option-${opt.code}`}
                  onClick={() => {
                    setLanguage(opt.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#EAF2EC]/80 text-[#0F766E] font-semibold'
                      : 'text-[#0F2138] hover:bg-[#F9F8F6]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-7 font-mono text-[11px] font-semibold text-[#4A5A6E] shrink-0">
                      {opt.shortLabel}
                    </span>
                    <span className="truncate">{opt.nativeName}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {opt.nativeName !== opt.englishName && (
                      <span className="text-[10px] font-normal text-[#4A5A6E]">
                        {opt.englishName}
                      </span>
                    )}
                    {selected && (
                      <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

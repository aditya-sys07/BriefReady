import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { FAQ_ITEMS } from '../engine/chatbot';
import { useLanguage } from '../i18n/LanguageContext';

export function FaqSection() {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="no-print scroll-mt-20 border-t border-[#0F2138]/10 bg-[#F9F8F6] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[960px] px-5 sm:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium text-[#0F766E]">
            {t.faqKicker}
          </p>
          <h2
            id="faq-heading"
            className="mt-1.5 font-display text-2xl font-medium tracking-tight text-[#0F2138] sm:text-3xl"
          >
            {t.faqTitle}
          </h2>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 divide-y divide-[#0F2138]/10 overflow-hidden rounded-[24px] border border-[#0F2138]/10 bg-white shadow-[0_12px_36px_-26px_rgba(15,33,56,0.16)]"
        >
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F9F8F6]/70 cursor-pointer sm:px-6"
                >
                  <span className="text-sm font-semibold text-[#0F2138] sm:text-[15px]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4A5A6E] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#C84B1D]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${item.id}`}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, height: 0 }
                      }
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: 0, height: 0 }
                      }
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm leading-relaxed text-[#4A5A6E] sm:px-6">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

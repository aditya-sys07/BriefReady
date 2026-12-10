import { motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';

interface MarqueeItem {
  quote: string;
  verdict: 'Confirmed' | 'Unclear' | 'Missing';
  note: string;
}

const ROW_ONE: MarqueeItem[] = [
  { quote: '“modern”', verdict: 'Unclear', note: 'Needs reference links' },
  { quote: '“5-page website”', verdict: 'Confirmed', note: 'Enters draft brief' },
  { quote: '“quickly / ASAP”', verdict: 'Unclear', note: 'Needs calendar date' },
  { quote: '“25 May 2026”', verdict: 'Confirmed', note: 'Exact deadline locked' },
  { quote: '“Content ownership”', verdict: 'Missing', note: 'Marked To be confirmed' },
  { quote: '“WhatsApp button”', verdict: 'Confirmed', note: 'Verified feature span' },
  { quote: '“simple & clean UI”', verdict: 'Unclear', note: 'Subjective style term' },
];

const ROW_TWO: MarqueeItem[] = [
  { quote: '“jaldi bana do”', verdict: 'Unclear', note: 'Hinglish urgency flagged' },
  { quote: '“Budget: ₹50,000”', verdict: 'Confirmed', note: 'Quoted verbatim' },
  { quote: '“Revision rounds”', verdict: 'Missing', note: 'Added to client questions' },
  { quote: '“Appointment form”', verdict: 'Confirmed', note: 'Added to checklist' },
  { quote: '“user-friendly”', verdict: 'Unclear', note: 'Define exact user flow' },
  { quote: '“Definition of done”', verdict: 'Missing', note: 'Marked To be confirmed' },
  { quote: '“Clinic team shares photos”', verdict: 'Confirmed', note: 'Asset owner verified' },
];

const VERDICT_STYLES: Record<MarqueeItem['verdict'], { card: string; label: string }> = {
  Confirmed: {
    card: 'border-[#0F766E]/20 bg-white/90 hover:border-[#0F766E]/45',
    label: 'text-[#0F766E]',
  },
  Unclear: {
    card: 'border-[#C84B1D]/20 bg-white/90 hover:border-[#C84B1D]/45',
    label: 'text-[#C84B1D]',
  },
  Missing: {
    card: 'border-[#0F2138]/15 bg-white/90 hover:border-[#0F2138]/35',
    label: 'text-[#0F2138]',
  },
};

function MarqueeCard({ item }: { item: MarqueeItem }) {
  const styles = VERDICT_STYLES[item.verdict];
  const cursorTheme =
    item.verdict === 'Confirmed'
      ? 'green'
      : item.verdict === 'Missing'
        ? 'navy'
        : 'orange';
  return (
    <div
      data-cursor-theme={cursorTheme}
      className={`group flex shrink-0 items-center gap-3.5 rounded-[18px] border px-4 py-2.5 shadow-[0_6px_22px_-18px_rgba(15,33,56,0.22)] transition-transform duration-200 hover:-translate-y-0.5 ${styles.card}`}
    >
      <span className="font-display text-sm font-medium text-[#0F2138] whitespace-nowrap">
        {item.quote}
      </span>
      <span className="text-[#0F2138]/20" aria-hidden="true">
        →
      </span>
      <span className={`font-mono text-xs font-semibold whitespace-nowrap ${styles.label}`}>
        {item.verdict}
      </span>
      <span className="hidden sm:inline text-[#0F2138]/18" aria-hidden="true">
        ·
      </span>
      <span className="hidden sm:inline text-xs text-[#4A5A6E] whitespace-nowrap">
        {item.note}
      </span>
    </div>
  );
}

export function LandingKineticMarquee() {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Examples of phrases BriefReady separates before work begins"
      className="no-print relative mt-14 overflow-x-clip py-4 sm:mt-16"
    >
      <div className="mb-3.5 flex items-center justify-between px-1 text-xs text-[#4A5A6E]">
        <span className="font-medium text-[#0F2138]">
          {t.marqueeHeader}
        </span>
        <span className="hidden sm:inline">{t.marqueeHoverHint}</span>
      </div>

      <div className="marquee-track marquee-mask space-y-3 overflow-hidden py-1">
        {/* Row 1 — scrolling left */}
        <div className="flex w-max gap-3 animate-marquee-left">
          {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
            <MarqueeCard key={`r1-${idx}`} item={item} />
          ))}
        </div>

        {/* Row 2 — scrolling right */}
        <div className="flex w-max gap-3 animate-marquee-right">
          {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
            <MarqueeCard key={`r2-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

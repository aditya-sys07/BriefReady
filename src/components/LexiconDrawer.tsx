import { Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { LexiconCategory, LexiconTerm } from '../engine/types';
import { useLanguage } from '../i18n/LanguageContext';

interface LexiconDrawerProps {
  open: boolean;
  onClose: () => void;
  lexicon: LexiconTerm[];
  onToggleTerm: (id: string) => void;
  onAddTerm: (term: string, category: LexiconCategory, reason: string) => void;
  onDeleteTerm: (id: string) => void;
  onResetLexicon: () => void;
  onApplyAndRerun: () => void;
}

const FILTER_CATS: Array<{ value: 'all' | LexiconCategory; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'hinglish', label: 'Hinglish' },
  { value: 'style', label: 'Style' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'budget', label: 'Budget' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'quality', label: 'Quality' },
];

export function LexiconDrawer({
  open,
  onClose,
  lexicon,
  onToggleTerm,
  onAddTerm,
  onDeleteTerm,
  onResetLexicon,
  onApplyAndRerun,
}: LexiconDrawerProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<'all' | LexiconCategory>('all');
  const [newTerm, setNewTerm] = useState('');
  const [newCategory, setNewCategory] = useState<LexiconCategory>('style');
  const [newReason, setNewReason] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filtered =
    filter === 'all' ? lexicon : lexicon.filter((item) => item.category === filter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTerm.trim();
    if (!cleaned) return;
    onAddTerm(
      cleaned,
      newCategory,
      newReason.trim() ||
        'Custom vague wording — ask the client to clarify with concrete scope, dates, or examples.'
    );
    setNewTerm('');
    setNewReason('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="lexicon-backdrop"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="no-print fixed inset-0 z-50 flex justify-end bg-[#0F2138]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lexicon-drawer-title"
        >
          <motion.div
            key="lexicon-panel"
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="flex h-full w-full max-w-lg flex-col bg-[#F9F8F6] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#0F2138]/10 bg-white px-6 py-5">
              <div>
                <h2
                  id="lexicon-drawer-title"
                  className="font-display text-xl font-medium text-[#0F2138]"
                >
                  {t.navLexicon}
                </h2>
                <p className="mt-1 text-xs text-[#4A5A6E]">
                  Every enabled term is flagged as Unclear with its plain-language reason.
                  Customize for your niche and re-run instantly.
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                onClick={onClose}
                aria-label="Close lexicon drawer"
                className="rounded-full p-2 text-[#4A5A6E] hover:bg-[#F9F8F6] hover:text-[#0F2138] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Add custom term form */}
              <form
                onSubmit={handleAdd}
                className="rounded-[20px] border border-[#0F2138]/10 bg-white p-4 space-y-3"
              >
                <h3 className="text-xs font-semibold text-[#0F2138]">Add custom term</h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value)}
                    placeholder='Phrase (e.g., "wow factor")'
                    aria-label="New vague phrase"
                    className="rounded-[12px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3 py-2 text-sm text-[#0F2138] focus:bg-white"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as LexiconCategory)}
                    aria-label="New vague phrase category"
                    className="rounded-[12px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3 py-2 text-sm text-[#0F2138] focus:bg-white"
                  >
                    <option value="style">Style</option>
                    <option value="timeline">Timeline</option>
                    <option value="budget">Budget</option>
                    <option value="quantity">Quantity</option>
                    <option value="quality">Quality</option>
                    <option value="hinglish">Hinglish</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="Why is this flagged? (plain-language note)"
                  aria-label="Reason why this phrase is vague"
                  className="w-full rounded-[12px] border border-[#0F2138]/15 bg-[#F9F8F6] px-3 py-2 text-sm text-[#0F2138] focus:bg-white"
                />
                <motion.button
                  type="submit"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2138] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E334D] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add term</span>
                </motion.button>
              </form>

              {/* Filter row */}
              <div className="flex flex-wrap gap-1.5">
                {FILTER_CATS.map((cat) => {
                  const active = filter === cat.value;
                  return (
                    <motion.button
                      key={cat.value}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                      onClick={() => setFilter(cat.value)}
                      className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F2138] text-white'
                          : 'bg-white text-[#4A5A6E] border border-[#0F2138]/10 hover:text-[#0F2138]'
                      }`}
                    >
                      {cat.label}
                    </motion.button>
                  );
                })}
              </div>

              {/* Term list */}
              <div className="space-y-2">
                {filtered.map((item) => (
                  <motion.div
                    key={item.id}
                    layout={!prefersReducedMotion}
                    className={`flex items-start gap-3 rounded-[16px] border p-3.5 transition-colors ${
                      item.enabled
                        ? 'border-[#0F2138]/10 bg-white'
                        : 'border-[#0F2138]/6 bg-white/50 opacity-60'
                    }`}
                  >
                    <input
                      id={`lex-toggle-${item.id}`}
                      type="checkbox"
                      checked={item.enabled}
                      onChange={() => onToggleTerm(item.id)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#C84B1D] cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor={`lex-toggle-${item.id}`}
                        className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0F2138] cursor-pointer"
                      >
                        <span>&ldquo;{item.term}&rdquo;</span>
                        <span className="text-xs font-normal text-[#4A5A6E]">
                          · {item.category}
                          {item.isCustom ? ' · custom' : ''}
                        </span>
                      </label>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4A5A6E]">
                        {item.reason}
                      </p>
                    </div>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteTerm(item.id)}
                        aria-label={`Remove custom term ${item.term}`}
                        className="p-1 text-[#4A5A6E] hover:text-[#C84B1D] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0F2138]/10 bg-white px-6 py-4">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={onResetLexicon}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 px-4 py-2 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset defaults</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={onApplyAndRerun}
                className="rounded-full bg-[#C84B1D] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#AE3E15] cursor-pointer"
              >
                Apply &amp; Re-run Analysis
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

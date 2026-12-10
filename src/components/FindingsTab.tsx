import {
  Check,
  Edit2,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Finding, FindingCategory, FindingStatus } from '../engine/types';
import { StatusPill } from './StatusPill';

interface FindingsTabProps {
  findings: Finding[];
  activeFindingId: string | null;
  onSelectFinding: (id: string) => void;
  onUpdateFinding: (id: string, patch: Partial<Finding>) => void;
  onReclassifyFinding: (id: string, nextStatus: FindingStatus) => void;
  onDismissFinding: (id: string) => void;
  onRestoreFinding: (id: string) => void;
  onDeleteFinding: (id: string) => void;
  onResolveMissing: (id: string, confirmedDetail: string) => void;
  onAddManualFinding: (item: {
    status: 'confirmed' | 'unclear';
    category: FindingCategory;
    label: string;
    detail: string;
  }) => void;
}

const CATEGORY_OPTIONS: Array<{ value: FindingCategory; label: string }> = [
  { value: 'deliverable', label: 'Deliverable / Overview' },
  { value: 'purpose', label: 'Site Purpose / Context' },
  { value: 'scope_pages', label: 'Pages / Scope' },
  { value: 'features', label: 'Features' },
  { value: 'content_owner', label: 'Content & Asset Ownership' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'budget', label: 'Budget' },
  { value: 'revisions', label: 'Number of Revisions' },
  { value: 'hosting_constraints', label: 'Hosting / Constraints' },
  { value: 'definition_of_done', label: 'Definition of Done' },
  { value: 'tone_style', label: 'Style / Visual Direction' },
  { value: 'other', label: 'Other' },
];

export function FindingsTab({
  findings,
  activeFindingId,
  onSelectFinding,
  onUpdateFinding,
  onReclassifyFinding,
  onDismissFinding,
  onRestoreFinding,
  onDeleteFinding,
  onResolveMissing,
  onAddManualFinding,
}: FindingsTabProps) {
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDetail, setEditDetail] = useState('');

  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveText, setResolveText] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [manualStatus, setManualStatus] = useState<'confirmed' | 'unclear'>('confirmed');
  const [manualCategory, setManualCategory] = useState<FindingCategory>('scope_pages');
  const [manualLabel, setManualLabel] = useState('');
  const [manualDetail, setManualDetail] = useState('');

  const [showDismissed, setShowDismissed] = useState(false);

  useEffect(() => {
    if (!activeFindingId) return;
    const node = cardRefs.current[activeFindingId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeFindingId]);

  const active = findings.filter((f) => !f.dismissed);
  const dismissed = findings.filter((f) => f.dismissed);

  const confirmed = active.filter((f) => f.status === 'confirmed');
  const unclear = active.filter((f) => f.status === 'unclear');
  const missing = active.filter((f) => f.status === 'missing');

  const startEdit = (f: Finding) => {
    setEditingId(f.id);
    setEditLabel(f.label);
    setEditDetail(f.detail);
  };

  const commitEdit = (f: Finding) => {
    const nextDetail = editDetail.trim();
    const nextLabel = editLabel.trim() || f.label;
    if (!nextDetail) return;
    // If edited text diverges from exact source quote on a non-missing item, convert to manual and clear stale quote span
    const matchesQuote = Boolean(f.quote) && nextDetail === f.quote;
    const becomesManual = f.status !== 'missing' && !matchesQuote;
    onUpdateFinding(f.id, {
      label: nextLabel,
      detail: nextDetail,
      isManual: becomesManual ? true : f.isManual,
      ...(becomesManual
        ? { quote: undefined, startIndex: undefined, endIndex: undefined }
        : {}),
    });
    setEditingId(null);
  };

  const handleAddManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDetail.trim()) return;
    const fallbackLabel =
      CATEGORY_OPTIONS.find((c) => c.value === manualCategory)?.label ?? 'Manual item';
    onAddManualFinding({
      status: manualStatus,
      category: manualCategory,
      label: manualLabel.trim() || fallbackLabel,
      detail: manualDetail.trim(),
    });
    setManualLabel('');
    setManualDetail('');
    setShowAddForm(false);
  };

  const renderFindingCard = (f: Finding) => {
    const isSelected = activeFindingId === f.id;
    const isEditing = editingId === f.id;
    const isResolving = resolvingId === f.id;

    return (
      <div
        key={f.id}
        ref={(node) => {
          cardRefs.current[f.id] = node;
        }}
        className={`rounded-[18px] border p-4 transition-all ${
          isSelected
            ? 'border-[#0F2138] bg-[#F9F8F6] shadow-xs'
            : 'border-[#0F2138]/10 bg-white hover:border-[#0F2138]/20'
        }`}
      >
        {isEditing ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor={`edit-label-${f.id}`}
                className="block text-xs font-medium text-[#4A5A6E] mb-1"
              >
                Label
              </label>
              <input
                id={`edit-label-${f.id}`}
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="w-full rounded-[12px] border border-[#0F2138]/20 bg-white px-3 py-2 text-sm text-[#0F2138]"
              />
            </div>
            <div>
              <label
                htmlFor={`edit-detail-${f.id}`}
                className="block text-xs font-medium text-[#4A5A6E] mb-1"
              >
                Detail
              </label>
              <textarea
                id={`edit-detail-${f.id}`}
                rows={2}
                value={editDetail}
                onChange={(e) => setEditDetail(e.target.value)}
                className="w-full rounded-[12px] border border-[#0F2138]/20 bg-white px-3 py-2 text-sm text-[#0F2138]"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!editDetail.trim()}
                onClick={() => commitEdit(f)}
                className="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0D625B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="inline-flex items-center gap-1 rounded-full border border-[#0F2138]/15 px-3.5 py-1.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-semibold text-[#0F2138]">{f.label}</p>
                  {f.isManual && (
                    <span className="text-xs font-medium text-[#4A5A6E]">
                      · Added manually
                    </span>
                  )}
                </div>

                {f.quote && !f.isManual ? (
                  <button
                    type="button"
                    onClick={() => onSelectFinding(f.id)}
                    className="mt-1.5 text-left text-sm text-[#0F2138] hover:underline cursor-pointer"
                  >
                    <span className="text-xs text-[#4A5A6E] mr-1.5">Quote:</span>
                    <span className="font-medium">&ldquo;{f.quote}&rdquo;</span>
                  </button>
                ) : (
                  <p className="mt-1 text-sm text-[#4A5A6E]">{f.detail}</p>
                )}
              </div>

              <StatusPill status={f.status} compact />
            </div>

            {f.status === 'unclear' && f.flagReason && (
              <p className="mt-2.5 w-full rounded-[12px] bg-[#FCF0E8]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[#0F2138]">
                <span className="font-semibold text-[#C84B1D]">
                  Why is this flagged?{' '}
                </span>
                {f.flagReason}
              </p>
            )}

            {/* Inline Resolve form for Missing items */}
            {f.status === 'missing' && isResolving && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!resolveText.trim()) return;
                  onResolveMissing(f.id, resolveText.trim());
                  setResolveText('');
                  setResolvingId(null);
                }}
                className="mt-3 rounded-[14px] bg-[#F9F8F6] p-3 space-y-2.5"
              >
                <label
                  htmlFor={`resolve-input-${f.id}`}
                  className="block text-xs font-medium text-[#0F2138]"
                >
                  Enter client-confirmed detail for &ldquo;{f.label}&rdquo; (will be marked Added manually):
                </label>
                <input
                  id={`resolve-input-${f.id}`}
                  type="text"
                  value={resolveText}
                  onChange={(e) => setResolveText(e.target.value)}
                  placeholder="e.g., Launch on 25 May 2026 / 2 revision rounds"
                  className="w-full rounded-[10px] border border-[#0F2138]/20 bg-white px-3 py-2 text-sm text-[#0F2138]"
                  autoFocus
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={!resolveText.trim()}
                    className="rounded-full bg-[#0F766E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0D625B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Confirm &amp; add to brief
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResolvingId(null);
                      setResolveText('');
                    }}
                    className="rounded-full border border-[#0F2138]/15 px-3 py-1.5 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Action row */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2 pt-2.5 border-t border-[#0F2138]/6 text-xs">
              {f.status === 'missing' && !isResolving && (
                <button
                  type="button"
                  onClick={() => {
                    setResolvingId(f.id);
                    setResolveText('');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EAF2EC] px-3 py-1 font-medium text-[#0F766E] hover:bg-[#D7E9DC] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resolve / Confirm</span>
                </button>
              )}

              {f.status === 'unclear' && (
                <>
                  <button
                    type="button"
                    onClick={() => onReclassifyFinding(f.id, 'confirmed')}
                    className="rounded-full bg-[#EAF2EC] px-2.5 py-1 font-medium text-[#0F766E] hover:bg-[#D7E9DC] cursor-pointer whitespace-nowrap"
                  >
                    Mark Confirmed
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissFinding(f.id)}
                    className="rounded-full border border-[#0F2138]/12 px-2.5 py-1 font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer whitespace-nowrap"
                  >
                    Dismiss
                  </button>
                </>
              )}

              {f.status === 'confirmed' && (
                <button
                  type="button"
                  onClick={() => onReclassifyFinding(f.id, 'unclear')}
                  className="rounded-full border border-[#C84B1D]/25 px-2.5 py-1 font-medium text-[#C84B1D] hover:bg-[#FCF0E8] cursor-pointer whitespace-nowrap"
                >
                  Move to Unclear
                </button>
              )}

              <button
                type="button"
                onClick={() => startEdit(f)}
                aria-label={`Edit ${f.label}`}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-[#4A5A6E] hover:bg-[#F9F8F6] hover:text-[#0F2138] cursor-pointer whitespace-nowrap"
              >
                <Edit2 className="h-3 w-3" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (editingId === f.id) setEditingId(null);
                  if (resolvingId === f.id) setResolvingId(null);
                  onDeleteFinding(f.id);
                }}
                aria-label={`Delete ${f.label}`}
                className="sm:ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-[#4A5A6E] hover:bg-[#FCF0E8] hover:text-[#C84B1D] cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Add Manual Item button & form */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#4A5A6E]">
          Click any quoted finding to spotlight it in the original message.
        </p>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2138]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Manual Item</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddManualSubmit}
          className="rounded-[20px] border border-[#0F2138]/15 bg-[#F9F8F6] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F2138]">
              Add manual finding
            </h3>
            <span className="text-xs text-[#4A5A6E]">
              Tagged &ldquo;Added manually&rdquo; (your responsibility to confirm)
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="manual-status"
                className="block text-xs font-medium text-[#4A5A6E] mb-1"
              >
                Status
              </label>
              <select
                id="manual-status"
                value={manualStatus}
                onChange={(e) =>
                  setManualStatus(e.target.value as 'confirmed' | 'unclear')
                }
                className="w-full rounded-[12px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
              >
                <option value="confirmed">Confirmed (enters Draft Brief)</option>
                <option value="unclear">Unclear (stays out of Draft Brief)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="manual-category"
                className="block text-xs font-medium text-[#4A5A6E] mb-1"
              >
                Brief Section
              </label>
              <select
                id="manual-category"
                value={manualCategory}
                onChange={(e) => setManualCategory(e.target.value as FindingCategory)}
                className="w-full rounded-[12px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label
              htmlFor="manual-label"
              className="block text-xs font-medium text-[#4A5A6E] mb-1"
            >
              Short label (optional)
            </label>
            <input
              id="manual-label"
              type="text"
              value={manualLabel}
              onChange={(e) => setManualLabel(e.target.value)}
              placeholder="e.g., Agreed revision rounds"
              className="w-full rounded-[12px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
            />
          </div>
          <div>
            <label
              htmlFor="manual-detail"
              className="block text-xs font-medium text-[#4A5A6E] mb-1"
            >
              Detail
            </label>
            <input
              id="manual-detail"
              type="text"
              required
              value={manualDetail}
              onChange={(e) => setManualDetail(e.target.value)}
              placeholder="e.g., Client confirmed 2 rounds of revisions on phone call"
              className="w-full rounded-[12px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#0F2138] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E334D] cursor-pointer"
            >
              Save manual item
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#0F2138]/15 px-4 py-2 text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Group 1: Confirmed */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#0F766E]">
            Confirmed ({confirmed.length})
          </h3>
          <span className="text-xs text-[#4A5A6E]">Feeds the Draft Brief</span>
        </div>
        {confirmed.length === 0 ? (
          <p className="rounded-[16px] bg-[#F9F8F6] px-4 py-3 text-sm text-[#4A5A6E]">
            No confirmed specifics extracted yet. All brief fields stay &ldquo;To be
            confirmed&rdquo; until verified.
          </p>
        ) : (
          <div className="space-y-2.5">{confirmed.map(renderFindingCard)}</div>
        )}
      </div>

      {/* Group 2: Unclear */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#C84B1D]">
            Unclear ({unclear.length})
          </h3>
          <span className="text-xs text-[#4A5A6E]">
            Kept out of Draft Brief until clarified
          </span>
        </div>
        {unclear.length === 0 ? (
          <p className="rounded-[16px] bg-[#F9F8F6] px-4 py-3 text-sm text-[#4A5A6E]">
            No vague or ambiguous wording flagged.
          </p>
        ) : (
          <div className="space-y-2.5">{unclear.map(renderFindingCard)}</div>
        )}
      </div>

      {/* Group 3: Missing */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1E293B]">
            Missing / To be confirmed ({missing.length})
          </h3>
          <span className="text-xs text-[#4A5A6E]">
            Resolve inline once client confirms
          </span>
        </div>
        {missing.length === 0 ? (
          <p className="rounded-[16px] bg-[#EAF2EC]/55 px-4 py-3 text-sm text-[#0F766E]">
            Every core checklist decision has a confirmed entry.
          </p>
        ) : (
          <div className="space-y-2.5">{missing.map(renderFindingCard)}</div>
        )}
      </div>

      {/* Dismissed items disclosure */}
      {dismissed.length > 0 && (
        <div className="border-t border-[#0F2138]/10 pt-4">
          <button
            type="button"
            onClick={() => setShowDismissed((prev) => !prev)}
            className="text-xs font-medium text-[#4A5A6E] hover:text-[#0F2138] cursor-pointer"
          >
            {showDismissed
              ? `Hide dismissed items (${dismissed.length})`
              : `Show dismissed items (${dismissed.length})`}
          </button>
          {showDismissed && (
            <div className="mt-3 space-y-2">
              {dismissed.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] bg-[#F9F8F6] px-3.5 py-2.5 text-xs text-[#4A5A6E]"
                >
                  <span className="truncate">
                    {item.label}: &ldquo;{item.quote ?? item.detail}&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() => onRestoreFinding(item.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:underline cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

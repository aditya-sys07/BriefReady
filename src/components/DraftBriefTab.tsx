import { Check, Clock, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { BRIEF_FIELD_META, TEAM_FIELD_META } from '../engine/export';
import {
  ChecklistItem,
  DraftBriefFields,
  FreelancerFormat,
  TeamBriefFields,
  TO_BE_CONFIRMED,
} from '../engine/types';

interface DraftBriefTabProps {
  freelancerFormat: FreelancerFormat;
  brief: DraftBriefFields;
  onEditBriefField: (key: keyof DraftBriefFields, value: string) => void;
  teamFields: TeamBriefFields;
  onEditTeamField: (key: keyof TeamBriefFields, value: string) => void;
  checklist: ChecklistItem[];
  onToggleChecklistItem: (id: string) => void;
  onEditChecklistItem: (id: string, value: string) => void;
  onAddChecklistItem: (label: string, value: string) => void;
  onDeleteChecklistItem: (id: string) => void;
}

interface EditableBriefInputProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onCommit: (nextValue: string) => void;
  className: string;
}

function EditableBriefInput({
  id,
  ariaLabel,
  value,
  onCommit,
  className,
}: EditableBriefInputProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(value);

  const displayed = focused ? draft : value;

  return (
    <input
      id={id}
      aria-label={ariaLabel}
      type="text"
      value={displayed}
      onFocus={(e) => {
        setFocused(true);
        setDraft(value === TO_BE_CONFIRMED ? '' : value);
        if (value === TO_BE_CONFIRMED) {
          // Present a clean empty input when replacing placeholder "To be confirmed"
          e.currentTarget.select();
        }
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (next.trim().length > 0) {
          onCommit(next);
        }
      }}
      onBlur={() => {
        setFocused(false);
        const cleaned = draft.trim();
        onCommit(cleaned.length > 0 ? cleaned : TO_BE_CONFIRMED);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          setDraft(value);
          setFocused(false);
          e.currentTarget.blur();
        }
      }}
      placeholder={TO_BE_CONFIRMED}
      className={className}
    />
  );
}

export function DraftBriefTab({
  freelancerFormat,
  brief,
  onEditBriefField,
  teamFields,
  onEditTeamField,
  checklist,
  onToggleChecklistItem,
  onEditChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
}: DraftBriefTabProps) {
  const [newLabel, setNewLabel] = useState('');
  const [newValue, setNewValue] = useState('');
  const [showNewRow, setShowNewRow] = useState(false);

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    onAddChecklistItem(newLabel.trim(), newValue.trim() || TO_BE_CONFIRMED);
    setNewLabel('');
    setNewValue('');
    setShowNewRow(false);
  };

  return (
    <div className="space-y-8">
      {/* Section A: Confirmed-Only Draft Brief Fields */}
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-[#0F2138]">
            {freelancerFormat === 'startup'
              ? 'Draft Project Brief (Team Format)'
              : 'Draft Project Brief (Standard)'}
          </h3>
          <p className="text-xs text-[#4A5A6E]">
            Reads strictly from Confirmed items. Clear any field to revert to &ldquo;To be
            confirmed&rdquo;.
          </p>
        </div>

        <div className="divide-y divide-[#0F2138]/8 rounded-[20px] border border-[#0F2138]/10 bg-white">
          {BRIEF_FIELD_META.map(({ key, label, helper }) => {
            const value = brief[key] || TO_BE_CONFIRMED;
            const isTbc = value === TO_BE_CONFIRMED;

            return (
              <div
                key={key}
                className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-12 sm:items-start sm:gap-4"
              >
                <div className="sm:col-span-4">
                  <label
                    htmlFor={`brief-field-${key}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-[#0F2138]"
                  >
                    {isTbc ? (
                      <Clock
                        className="h-3.5 w-3.5 text-[#4A5A6E] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Check
                        className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{label}</span>
                  </label>
                  <p className="mt-0.5 text-xs text-[#4A5A6E]">{helper}</p>
                </div>

                <div className="sm:col-span-8">
                  <EditableBriefInput
                    id={`brief-field-${key}`}
                    value={value}
                    onCommit={(nextVal) => onEditBriefField(key, nextVal)}
                    className={`w-full rounded-[12px] border px-3.5 py-2 text-sm transition-colors ${
                      isTbc
                        ? 'border-[#0F2138]/10 bg-[#F9F8F6] text-[#4A5A6E] italic'
                        : 'border-[#0F766E]/25 bg-[#EAF2EC]/40 font-medium text-[#0F2138]'
                    } focus:border-[#0F2138] focus:bg-white focus:text-[#0F2138] focus:not-italic`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Brief Format extra fields for Small Startup */}
      {freelancerFormat === 'startup' && (
        <div data-testid="team-brief-fields">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-medium text-[#0F2138]">
              Team Coordination (Small Startup)
            </h3>
            <p className="text-xs text-[#4A5A6E]">
              Internal ownership and approver alignment — defaults to &ldquo;To be
              confirmed&rdquo;.
            </p>
          </div>

          <div className="divide-y divide-[#0F2138]/8 rounded-[20px] border border-[#C84B1D]/20 bg-[#FCF0E8]/25">
            {TEAM_FIELD_META.map(({ key, label, helper }) => {
              const value = teamFields[key] || TO_BE_CONFIRMED;
              const isTbc = value === TO_BE_CONFIRMED;

              return (
                <div
                  key={key}
                  className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-12 sm:items-start sm:gap-4"
                >
                  <div className="sm:col-span-4">
                    <label
                      htmlFor={`team-field-${key}`}
                      className="flex items-center gap-1.5 text-sm font-medium text-[#0F2138]"
                    >
                      {isTbc ? (
                        <Clock
                          className="h-3.5 w-3.5 text-[#4A5A6E] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check
                          className="h-3.5 w-3.5 text-[#0F766E] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{label}</span>
                    </label>
                    <p className="mt-0.5 text-xs text-[#4A5A6E]">{helper}</p>
                  </div>

                  <div className="sm:col-span-8">
                    <EditableBriefInput
                      id={`team-field-${key}`}
                      value={value}
                      onCommit={(nextVal) => onEditTeamField(key, nextVal)}
                      className={`w-full rounded-[12px] border px-3.5 py-2 text-sm transition-colors ${
                        isTbc
                          ? 'border-[#0F2138]/10 bg-white/80 text-[#4A5A6E] italic'
                          : 'border-[#0F766E]/25 bg-[#EAF2EC]/50 font-medium text-[#0F2138]'
                      } focus:border-[#0F2138] focus:bg-white focus:text-[#0F2138] focus:not-italic`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section B: Interactive Alignment & Deliverables Checklist */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-medium text-[#0F2138]">
              Deliverables &amp; Sign-Off Checklist
            </h3>
            <p className="text-xs text-[#4A5A6E]">
              Key sign-off essentials (Deliverables, Revisions, Deadline, Content Owner,
              Definition of Done) are highlighted.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewRow((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-[#0F2138]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2138] hover:bg-[#F9F8F6] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add item</span>
          </button>
        </div>

        {showNewRow && (
          <form
            onSubmit={handleAddChecklist}
            className="mb-4 rounded-[16px] border border-[#0F2138]/12 bg-[#F9F8F6] p-3.5 space-y-2.5"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Checklist item name (e.g., Analytics setup)"
                aria-label="New checklist item label"
                className="rounded-[10px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
              />
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Confirmed detail (or leave blank for To be confirmed)"
                aria-label="New checklist item detail"
                className="rounded-[10px] border border-[#0F2138]/15 bg-white px-3 py-2 text-sm text-[#0F2138]"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-full bg-[#0F2138] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1E334D] cursor-pointer"
              >
                Add to checklist
              </button>
              <button
                type="button"
                onClick={() => setShowNewRow(false)}
                className="rounded-full border border-[#0F2138]/15 px-3 py-1.5 text-xs font-medium text-[#4A5A6E] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {checklist.map((item) => {
            const isTbc = item.value === TO_BE_CONFIRMED;
            return (
              <div
                key={item.id}
                className={`flex flex-col gap-2 rounded-[16px] border p-3.5 sm:flex-row sm:items-center sm:gap-3 ${
                  item.keyFocus
                    ? 'border-[#C84B1D]/20 bg-[#FBF5DF]/55'
                    : 'border-[#0F2138]/10 bg-white'
                }`}
              >
                <div className="flex items-center gap-3 sm:w-52 shrink-0">
                  <input
                    id={`chk-${item.id}`}
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleChecklistItem(item.id)}
                    className="h-4 w-4 rounded accent-[#0F766E] cursor-pointer shrink-0"
                  />
                  <label
                    htmlFor={`chk-${item.id}`}
                    className={`text-sm font-medium cursor-pointer ${
                      item.checked ? 'line-through text-[#4A5A6E]' : 'text-[#0F2138]'
                    }`}
                  >
                    {item.label}
                  </label>
                </div>

                <div className="flex flex-1 items-center gap-2">
                  <EditableBriefInput
                    ariaLabel={`${item.label} checklist value`}
                    value={item.value}
                    onCommit={(nextVal) => onEditChecklistItem(item.id, nextVal)}
                    className={`w-full rounded-[10px] border px-3 py-1.5 text-sm ${
                      isTbc
                        ? 'border-[#0F2138]/10 bg-white/80 text-[#4A5A6E] italic'
                        : 'border-[#0F766E]/25 bg-white text-[#0F2138] font-medium'
                    } focus:border-[#0F2138] focus:bg-white focus:text-[#0F2138] focus:not-italic`}
                  />
                  {item.keyFocus && (
                    <span className="hidden lg:inline text-[11px] font-medium text-[#C84B1D] whitespace-nowrap shrink-0">
                      Key sign-off
                    </span>
                  )}
                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteChecklistItem(item.id)}
                      aria-label={`Remove ${item.label}`}
                      className="p-1.5 text-[#4A5A6E] hover:text-[#C84B1D] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { Mail, MessageSquare } from 'lucide-react';
import { formatClientQuestionsText } from '../engine/export';
import { ClientQuestion, QuestionTone } from '../engine/types';

interface ClientQuestionsTabProps {
  questions: ClientQuestion[];
  tone: QuestionTone;
  onToneChange: (tone: QuestionTone) => void;
  onToggleQuestion: (id: string) => void;
  onEditQuestion: (id: string, text: string) => void;
}

export function ClientQuestionsTab({
  questions,
  tone,
  onToneChange,
  onToggleQuestion,
  onEditQuestion,
}: ClientQuestionsTabProps) {
  const activeCount = questions.filter((q) => q.enabled).length;
  const formattedPreview = formatClientQuestionsText(questions, tone, 'txt');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-medium text-[#0F2138]">
            Prioritized Client Questions ({activeCount} selected)
          </h3>
          <p className="text-xs text-[#4A5A6E]">
            Ranked by impact on scope, cost, and timeline. Example options appear only
            here — never in the Draft Brief.
          </p>
        </div>

        {/* Tone toggle: WhatsApp / Chat vs Email */}
        <div
          role="group"
          aria-label="Message tone"
          className="inline-flex items-center gap-1 rounded-full bg-[#F9F8F6] p-1 border border-[#0F2138]/10"
        >
          <button
            type="button"
            aria-pressed={tone === 'whatsapp'}
            onClick={() => onToneChange('whatsapp')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tone === 'whatsapp'
                ? 'bg-[#0F2138] text-white'
                : 'text-[#4A5A6E] hover:text-[#0F2138]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp / Chat</span>
          </button>
          <button
            type="button"
            aria-pressed={tone === 'email'}
            onClick={() => onToneChange('email')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tone === 'email'
                ? 'bg-[#0F2138] text-white'
                : 'text-[#4A5A6E] hover:text-[#0F2138]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Email</span>
          </button>
        </div>
      </div>

      {/* Editable prioritized question list */}
      <div className="space-y-3">
        {questions.map((q) => (
          <div
            key={q.id}
            className={`rounded-[18px] border p-4 transition-colors ${
              q.enabled
                ? 'border-[#0F2138]/12 bg-white'
                : 'border-[#0F2138]/8 bg-[#F9F8F6]/70 opacity-65'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                id={`q-toggle-${q.id}`}
                type="checkbox"
                checked={q.enabled}
                onChange={() => onToggleQuestion(q.id)}
                aria-label={`Include question ${q.priority}`}
                className="mt-1 h-4 w-4 rounded accent-[#0F766E] cursor-pointer shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5A6E]">
                  <span className="font-mono font-medium text-[#0F2138] tabular-nums">
                    #{q.priority}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.impact}</span>
                </div>
                <textarea
                  aria-label={`Edit question ${q.priority}`}
                  rows={2}
                  value={q.text}
                  onChange={(e) => onEditQuestion(q.id, e.target.value)}
                  className="w-full resize-none rounded-[12px] border border-[#0F2138]/12 bg-[#F9F8F6] px-3 py-2 text-sm text-[#0F2138] focus:border-[#0F2138] focus:bg-white"
                />
                {q.exampleOptions && (
                  <p className="text-xs leading-relaxed text-[#4A5A6E]">
                    {q.exampleOptions}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Live copy-ready preview */}
      <div className="rounded-[20px] border border-[#0F2138]/10 bg-[#F9F8F6] p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#4A5A6E]">
          <span>
            Ready-to-send preview ({tone === 'whatsapp' ? 'WhatsApp / Chat' : 'Email'})
          </span>
          <span>Plain text</span>
        </div>
        <pre className="allow-select whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#0F2138]">
          {formattedPreview}
        </pre>
      </div>
    </div>
  );
}

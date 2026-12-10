import { AlertTriangle, Check, Clock } from 'lucide-react';
import { FindingStatus } from '../engine/types';

interface StatusPillProps {
  status: FindingStatus;
  label?: string;
  compact?: boolean;
}

/**
 * Color-independent status indicator (icon + text + semantic color):
 * - CONFIRMED: deep teal #0F766E + Check icon
 * - UNCLEAR: burnt orange #C84B1D + AlertTriangle icon
 * - MISSING / TO BE CONFIRMED: slate #1E293B + Clock icon
 */
export function StatusPill({ status, label, compact = false }: StatusPillProps) {
  const config = {
    confirmed: {
      defaultLabel: 'Confirmed',
      Icon: Check,
      classes: 'bg-[#EAF2EC] text-[#0F766E] border-[#0F766E]/20',
    },
    unclear: {
      defaultLabel: 'Unclear',
      Icon: AlertTriangle,
      classes: 'bg-[#FCF0E8] text-[#C84B1D] border-[#C84B1D]/20',
    },
    missing: {
      defaultLabel: 'Missing',
      Icon: Clock,
      classes: 'bg-[#F1F4F8] text-[#1E293B] border-[#1E293B]/15',
    },
  }[status];

  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? config.defaultLabel}</span>
    </span>
  );
}

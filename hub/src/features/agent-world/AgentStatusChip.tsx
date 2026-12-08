/**
 * The small status pill used in headers, cards and the details panel. The
 * icon and the written label both carry the status, so colour is never the
 * only signal.
 */

import type { AgentStatus } from './types';
import { STATUS_ICONS, STATUS_LABELS, STATUS_TONES } from './presentation';

interface AgentStatusChipProps {
  status: AgentStatus;
  className?: string;
}

export default function AgentStatusChip({ status, className = '' }: AgentStatusChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium leading-tight ${STATUS_TONES[status]} ${className}`.trim()}
    >
      <span aria-hidden="true">{STATUS_ICONS[status]}</span>
      {STATUS_LABELS[status]}
    </span>
  );
}
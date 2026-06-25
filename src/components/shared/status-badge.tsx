import { STATUS_LABELS } from '#/constants/STATUS_LABELS'
import type { StatusLabelKey } from '#/constants/STATUS_LABELS'
import { cn } from '#/lib/utils'

export interface StatusBadgeProps {
  status: StatusLabelKey
  // Override the default label from STATUS_LABELS. Same underlying status
  // token (colours, semantics) with a different display string — used when
  // a screen calls the same state by a different name (e.g. "Ongoing"
  // for active campaigns on the dashboard).
  label?: string
  className?: string
}

const statusClasses: Record<StatusLabelKey, string> = {
  active:
    'border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]',
  pending:
    'border-[var(--status-pending-border)] bg-[var(--status-pending-bg)] text-[var(--status-pending-text)]',
  report_pending:
    'border-[var(--status-pending-border)] bg-[var(--status-pending-bg)] text-[var(--status-pending-text)]',
  draft:
    'border-[var(--status-draft-border)] bg-[var(--status-draft-bg)] text-[var(--status-draft-text)]',
  paused:
    'border-[var(--status-paused-border)] bg-[var(--status-paused-bg)] text-[var(--status-paused-text)]',
  closed:
    'border-[var(--status-closed-border)] bg-[var(--status-closed-bg)] text-[var(--status-closed-text)]',
  failed:
    'border-[var(--status-failed-border)] bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]',
  forfeited:
    'border-[var(--status-forfeited-border)] bg-[var(--status-forfeited-bg)] text-[var(--status-forfeited-text)]',
  approved:
    'border-[var(--status-approved-border)] bg-[var(--status-approved-bg)] text-[var(--status-approved-text)]',
  paid: 'border-[var(--status-paid-border)] bg-[var(--status-paid-bg)] text-[var(--status-paid-text)]',
  breakout:
    'border-[var(--status-breakout-border)] bg-[var(--status-breakout-bg)] text-[var(--status-breakout-text)]',
}

export default function StatusBadge({
  status,
  label,
  className,
}: StatusBadgeProps) {
  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
        statusClasses[status],
        className,
      )}
    >
      {label ?? STATUS_LABELS[status]}
    </span>
  )
}

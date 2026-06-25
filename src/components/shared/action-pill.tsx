import { CheckCircle2, Clock, Info, X } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export interface ActionPillProps {
  label: string
  variant?: 'success' | 'pending' | 'info'
  dismissible?: boolean
  onDismiss?: () => void
}

const variantClasses = {
  success:
    'border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]',
  pending:
    'border-[var(--status-pending-border)] bg-[var(--status-pending-bg)] text-[var(--status-pending-text)]',
  info: 'border-[var(--status-approved-border)] bg-[var(--status-approved-bg)] text-[var(--status-approved-text)]',
} as const

const variantIcons = {
  success: CheckCircle2,
  pending: Clock,
  info: Info,
} as const

export default function ActionPill({
  label,
  variant = 'success',
  dismissible = false,
  onDismiss,
}: ActionPillProps) {
  const Icon = variantIcons[variant]

  return (
    <span
      role="status"
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium',
        variantClasses[variant],
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
      {dismissible && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Dismiss"
          className="size-4 text-muted-foreground hover:text-destructive"
          onClick={onDismiss}
        >
          <X aria-hidden="true" className="size-3" />
        </Button>
      )}
    </span>
  )
}

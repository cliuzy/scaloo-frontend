import { CheckCircle2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '#/lib/utils'

export interface SelectableCardProps {
  icon: LucideIcon
  heading: string
  body: string
  selected: boolean
  onSelect: () => void
  disabled?: boolean
  className?: string
}

export default function SelectableCard({
  icon: Icon,
  heading,
  body,
  selected,
  onSelect,
  disabled,
  className,
}: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'relative flex flex-col items-start gap-3 rounded-lg border-2 p-5 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        selected
          ? 'border-primary bg-(--selectable-selected-bg)'
          : 'border-border bg-card hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
        className,
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          'size-8 transition-colors',
          selected ? 'text-primary' : 'text-muted-foreground',
        )}
      />
      <div>
        <h3 className="heading-md m-0">{heading}</h3>
        <p className="body-md mt-1 mb-0 text-muted-foreground">{body}</p>
      </div>
      {selected && (
        <CheckCircle2
          aria-hidden
          className="absolute top-3 right-3 size-5 text-primary"
        />
      )}
    </button>
  )
}

import { Plus } from 'lucide-react'
import { toast } from 'sonner'

import type { Cycle } from '#/data/cycles'
import { cn } from '#/lib/utils'

export interface CycleTabsProps {
  cycles: ReadonlyArray<Cycle>
  activeCycleId: string | null
  onSelectCycle: (cycleId: string) => void
  // Wired by the route — opens the New Cycle modal. If omitted, the button
  // falls back to a toast stub so this component stays drop-in.
  onAddCycle?: () => void
}

export default function CycleTabs({
  cycles,
  activeCycleId,
  onSelectCycle,
  onAddCycle,
}: CycleTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Campaign cycles"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {cycles.map((cycle) => {
        const isActive = cycle.id === activeCycleId
        const isDraft = cycle.status === 'draft'
        return (
          <button
            key={cycle.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCycle(cycle.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[12px] transition-colors',
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-(--surface-muted) text-foreground hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
            )}
          >
            C{cycle.cycleNo}
            {isDraft && (
              <span
                className={cn(
                  'rounded-full border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide',
                  isActive
                    ? 'border-primary-foreground/40 bg-primary-foreground/10 text-primary-foreground'
                    : 'border-(--status-draft-border) bg-(--status-draft-bg) text-(--status-draft-text)',
                )}
              >
                Draft
              </span>
            )}
          </button>
        )
      })}
      <button
        type="button"
        onClick={() => {
          if (onAddCycle) {
            onAddCycle()
            return
          }
          toast.info('New Cycle modal — coming soon')
        }}
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-border px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors',
          'hover:border-primary hover:text-primary',
        )}
      >
        <Plus aria-hidden className="size-3.5" />
        New Cycle
      </button>
    </div>
  )
}

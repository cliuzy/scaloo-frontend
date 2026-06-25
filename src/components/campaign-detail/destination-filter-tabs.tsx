import type { CampaignDestination } from '#/data/campaign-destinations'
import { cn } from '#/lib/utils'

export interface DestinationFilterTabsProps {
  destinations: ReadonlyArray<CampaignDestination>
  // null = "All"
  value: string | null
  onChange: (next: string | null) => void
}

export default function DestinationFilterTabs({
  destinations,
  value,
  onChange,
}: DestinationFilterTabsProps) {
  if (destinations.length === 0) return null
  const tabs = [
    { id: null, label: 'All' },
    ...destinations.map((d) => ({ id: d.id, label: d.label })),
  ]

  return (
    <div
      role="tablist"
      aria-label="Destination filter"
      className="flex items-center gap-1 overflow-x-auto border-b border-border"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === value
        return (
          <button
            key={tab.id ?? 'all'}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              '-mb-px shrink-0 border-b-2 px-3 py-2 text-[13px] font-medium transition-colors',
              isActive
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

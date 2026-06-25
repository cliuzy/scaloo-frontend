import { Calendar, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'

export const DATE_RANGE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'cycle', label: 'This cycle' },
  { value: 'all', label: 'All time' },
] as const

export type DateRangePreset = (typeof DATE_RANGE_PRESETS)[number]['value']

export interface DateRangeFilterProps {
  value: DateRangePreset
  onChange: (next: DateRangePreset) => void
}

const LABEL_BY_VALUE: Record<DateRangePreset, string> = Object.fromEntries(
  DATE_RANGE_PRESETS.map((p) => [p.value, p.label] as const),
) as Record<DateRangePreset, string>

export default function DateRangeFilter({
  value,
  onChange,
}: DateRangeFilterProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          <Calendar aria-hidden className="size-3.5 text-muted-foreground" />
          {LABEL_BY_VALUE[value]}
          <ChevronDown aria-hidden className="size-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {DATE_RANGE_PRESETS.map((preset) => (
          <DropdownMenuItem
            key={preset.value}
            onSelect={() => onChange(preset.value)}
          >
            {preset.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => toast.info('Custom range picker — coming soon')}
        >
          Custom range…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

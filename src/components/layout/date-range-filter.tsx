import { useState } from 'react'
import { CalendarRange, ChevronDown } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import { cn } from '#/lib/utils'

export type DateRangePresetKey =
  | 'today'
  | 'last_7'
  | 'this_cycle'
  | 'all_time'
  | 'custom'

interface Preset {
  key: DateRangePresetKey
  label: string
}

const PRESETS: ReadonlyArray<Preset> = [
  { key: 'today', label: 'Today' },
  { key: 'last_7', label: 'Last 7 days' },
  { key: 'this_cycle', label: 'This cycle' },
  { key: 'all_time', label: 'All time' },
  { key: 'custom', label: 'Custom range' },
]

export interface DateRangeFilterProps {
  value?: DateRangePresetKey
  onChange?: (next: DateRangePresetKey) => void
  className?: string
}

export default function DateRangeFilter({
  value,
  onChange,
  className,
}: DateRangeFilterProps) {
  const [internal, setInternal] = useState<DateRangePresetKey>('this_cycle')
  const [open, setOpen] = useState(false)
  const active = value ?? internal
  const activeLabel = PRESETS.find((p) => p.key === active)?.label ?? 'Filter'

  const handleSelect = (next: DateRangePresetKey) => {
    if (onChange) onChange(next)
    else setInternal(next)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn('gap-2', className)}
          aria-label="Filter by date range"
        >
          <CalendarRange aria-hidden className="size-4" />
          <span className="hidden sm:inline">{activeLabel}</span>
          <ChevronDown aria-hidden className="size-3.5 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="center" className="w-56 p-1">
        <ul role="listbox" className="flex flex-col">
          {PRESETS.map((preset) => (
            <li key={preset.key}>
              <button
                type="button"
                role="option"
                aria-selected={preset.key === active}
                onClick={() => handleSelect(preset.key)}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] transition-colors',
                  preset.key === active
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-accent/60 hover:text-accent-foreground',
                )}
              >
                {preset.label}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

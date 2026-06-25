import { Skeleton } from '#/components/ui/skeleton'
import { cn } from '#/lib/utils'

export interface MetricTileProps {
  // Accepts a node so callers can decorate the label (e.g. a real-time pulse
  // dot next to "Conversions" on the campaign detail page). Plain strings
  // keep working unchanged.
  label: React.ReactNode
  value: string
  delta?: number
  isPending?: boolean
  className?: string
}

function DeltaPill({ delta }: { delta: number }) {
  const isPositive = delta >= 0
  return (
    <span
      className={cn(
        'label-sm inline-flex items-center rounded-full border px-2 py-0.5',
        isPositive
          ? 'border-(--metric-delta-positive-border) bg-(--metric-delta-positive-bg) text-(--metric-delta-positive-text)'
          : 'border-(--metric-delta-negative-border) bg-(--metric-delta-negative-bg) text-(--metric-delta-negative-text)',
      )}
    >
      {isPositive ? '+' : ''}
      {delta.toFixed(1)}%
    </span>
  )
}

export default function MetricTile({
  label,
  value,
  delta,
  isPending,
  className,
}: MetricTileProps) {
  return (
    <div
      className={cn(
        'min-w-[140px] rounded-lg border border-border bg-card p-5 shadow-sm',
        className,
      )}
    >
      <p className="body-sm m-0 uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      {isPending ? (
        <Skeleton className="mt-3 h-7 w-32 rounded" />
      ) : (
        <p className="heading-xl mt-2 mb-0">{value}</p>
      )}
      {!isPending && delta !== undefined && (
        <div className="mt-2">
          <DeltaPill delta={delta} />
        </div>
      )}
    </div>
  )
}

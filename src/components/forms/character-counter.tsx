import { cn } from '#/lib/utils'

export interface CharacterCounterProps {
  value: string
  max: number
}

export default function CharacterCounter({
  value,
  max,
}: CharacterCounterProps) {
  const count = value.length
  const ratio = count / max

  return (
    <p
      className={cn(
        'm-0 text-right text-[11px]',
        ratio >= 1
          ? 'text-destructive'
          : ratio >= 0.8
            ? 'text-[var(--status-pending-text)]'
            : 'text-muted-foreground',
      )}
    >
      {count}/{max}
    </p>
  )
}

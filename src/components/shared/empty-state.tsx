import type { LucideIcon } from 'lucide-react'

export interface EmptyStateProps {
  icon: LucideIcon
  heading: string
  body: string
  action?: React.ReactNode
}

export default function EmptyState({
  icon: Icon,
  heading,
  body,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon
        aria-hidden="true"
        className="size-12 text-muted-foreground opacity-40"
      />
      <h2 className="heading-md mt-4">{heading}</h2>
      <p className="body-md mt-2 max-w-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

import { cn } from '#/lib/utils'

export interface LoadingSkeletonProps {
  variant?:
    | 'text-sm'
    | 'text-md'
    | 'text-lg'
    | 'block-sm'
    | 'block-md'
    | 'block-lg'
    | 'table-row'
    | 'tile'
  className?: string
}

const variantClasses = {
  'text-sm': 'h-3 w-24 rounded-full',
  'text-md': 'h-4 w-32 rounded-full',
  'text-lg': 'h-5 w-48 rounded-full',
  'block-sm': 'h-8 w-full',
  'block-md': 'h-12 w-full',
  'block-lg': 'h-32 w-full',
  'table-row': 'h-12 w-full',
  tile: 'h-24 w-full rounded-lg',
} as const

export default function LoadingSkeleton({
  variant = 'block-md',
  className,
}: LoadingSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded bg-border',
        variantClasses[variant],
        className,
      )}
    />
  )
}

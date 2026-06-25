import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'

import { cn } from '#/lib/utils'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface BreadcrumbBarProps {
  items: BreadcrumbItem[]
  className?: string
}

export default function BreadcrumbBar({
  items,
  className,
}: BreadcrumbBarProps) {
  const visibleItems = items.slice(-3)

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-1.5', className)}
    >
      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1

        return (
          <span
            key={`${item.label}-${index}`}
            className="flex items-center gap-1.5"
          >
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-[13px] font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                {item.label}
              </Link>
            ) : (
              <span className="heading-md">{item.label}</span>
            )}
            {!isLast && (
              <ChevronRight
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
            )}
          </span>
        )
      })}
    </nav>
  )
}

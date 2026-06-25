import { MoreHorizontal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'

export interface DetailField {
  label: string
  value: React.ReactNode
}

export interface DetailMenuAction {
  label: string
  onSelect: () => void
  icon?: LucideIcon
  destructive?: boolean
}

export interface DetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  // Read out to screen readers; also shown under the title when present.
  description: string
  headerAccessory?: React.ReactNode
  fields: ReadonlyArray<DetailField>
  primaryAction: { label: string; onSelect: () => void }
  menuActions: ReadonlyArray<DetailMenuAction>
}

export default function DetailSheet({
  open,
  onOpenChange,
  title,
  description,
  headerAccessory,
  fields,
  primaryAction,
  menuActions,
}: DetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="heading-md pr-8">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
          {headerAccessory && <div className="mt-2">{headerAccessory}</div>}
        </SheetHeader>

        <dl className="flex-1 overflow-y-auto px-4 py-2">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex items-start justify-between gap-4 border-b border-border/60 py-2.5 last:border-b-0"
            >
              <dt className="body-sm m-0 shrink-0">{field.label}</dt>
              <dd className="m-0 text-right text-sm font-medium text-foreground">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        <SheetFooter className="flex-row items-center gap-2 border-t border-border">
          <Button
            type="button"
            className="flex-1"
            onClick={primaryAction.onSelect}
          >
            {primaryAction.label}
          </Button>
          {menuActions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="More actions"
                >
                  <MoreHorizontal aria-hidden className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {menuActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <DropdownMenuItem
                      key={action.label}
                      onSelect={action.onSelect}
                      className={cn(
                        action.destructive &&
                          'text-destructive focus:text-destructive',
                      )}
                    >
                      {Icon && <Icon aria-hidden className="size-4" />}
                      {action.label}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

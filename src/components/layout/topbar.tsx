import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { Bell, LogOut, Menu, Settings, User } from 'lucide-react'
import { toast } from 'sonner'

import { ROUTES } from '#/constants/ROUTES'
import { ROLES, ROLE_LABELS } from '#/constants/ROLES'
import { getInitials, useAuth } from '#/hooks/useAuth'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import BreadcrumbBar from '#/components/layout/breadcrumb-bar'
import type { BreadcrumbItem } from '#/components/layout/breadcrumb-bar'
import DateRangeFilter from '#/components/layout/date-range-filter'

const DATE_FILTER_PATHS = new Set<string>([
  ROUTES.dashboard,
  ROUTES.campaigns,
  ROUTES.brands,
  ROUTES.humans,
])

function showDateFilterFor(pathname: string): boolean {
  if (DATE_FILTER_PATHS.has(pathname)) return true
  return (
    pathname.startsWith(`${ROUTES.campaigns}/`) ||
    pathname.startsWith(`${ROUTES.brands}/`)
  )
}

export interface TopbarProps {
  title?: string
  breadcrumbs?: ReadonlyArray<BreadcrumbItem>
  onOpenMobileSidebar: () => void
}

export default function Topbar({
  title = 'Dashboard',
  breadcrumbs,
  onOpenMobileSidebar,
}: TopbarProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const showFilter = showDateFilterFor(location.pathname)
  const notificationCount = user?.notificationCount ?? 0
  const items: ReadonlyArray<BreadcrumbItem> = breadcrumbs ?? [{ label: title }]
  // Talent users share this topbar but their notifications / profile / settings
  // pages aren't built yet — and the platform ones are off-limits to them — so
  // those controls stub to a toast instead of navigating into a page the route
  // guard would just bounce.
  const isTalent = user?.role === ROLES.talent

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-3 md:px-6">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        aria-label="Open navigation menu"
        onClick={onOpenMobileSidebar}
      >
        <Menu aria-hidden className="size-5" />
      </Button>

      <div className="min-w-0 flex-1">
        <BreadcrumbBar items={[...items]} />
      </div>

      {showFilter && (
        <div className="hidden md:flex md:flex-1 md:justify-center">
          <DateRangeFilter />
        </div>
      )}

      <div className="flex flex-1 items-center justify-end gap-1">
        {isTalent ? (
          <button
            type="button"
            aria-label={
              notificationCount > 0
                ? `Notifications (${notificationCount} unresolved)`
                : 'Notifications'
            }
            onClick={() => toast.info('Notifications — coming soon')}
            className="relative inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Bell aria-hidden className="size-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground tabular-nums">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </button>
        ) : (
          <Link
            to={ROUTES.notifications}
            aria-label={
              notificationCount > 0
                ? `Notifications (${notificationCount} unresolved)`
                : 'Notifications'
            }
            className="relative inline-flex size-8 items-center justify-center rounded-md text-muted-foreground no-underline hover:bg-accent hover:text-accent-foreground"
          >
            <Bell aria-hidden className="size-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground tabular-nums">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </Link>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account menu"
              className="flex size-8 items-center justify-center rounded-full border border-(--status-approved-border) bg-primary text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {user ? getInitials(user.name) : '?'}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {user && (
              <>
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate text-[13px]">{user.name}</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {ROLE_LABELS[user.role]}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              onSelect={() =>
                isTalent
                  ? toast.info('Profile — coming soon')
                  : navigate({ to: ROUTES.settings })
              }
            >
              <User aria-hidden className="size-4" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                isTalent
                  ? toast.info('Settings — coming soon')
                  : navigate({ to: ROUTES.settings })
              }
            >
              <Settings aria-hidden className="size-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={logout}>
              <LogOut aria-hidden className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

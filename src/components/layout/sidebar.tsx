import { useCallback, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import {
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  Shield,
  UserCog,
  Users,
} from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import {
  ADMIN_ROLES,
  ROLE_LABELS,
  STAFF_ROLES,
  SUPER_ADMIN_ONLY,
  TALENT_ONLY,
} from '#/constants/ROLES'
import type { Role } from '#/constants/ROLES'
import { cn } from '#/lib/utils'
import { getInitials, useAuth } from '#/hooks/useAuth'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'

const SIDEBAR_LS_KEY = 'sidebar_collapsed'
const DESKTOP_BREAKPOINT = 1024

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  roles: ReadonlyArray<Role>
  showBadge?: boolean
}

const mainNavItems: ReadonlyArray<NavItem> = [
  // Talent-only items first — a talent user sees just these.
  {
    label: 'Dashboard',
    to: ROUTES.talentDashboard,
    icon: LayoutDashboard,
    roles: TALENT_ONLY,
  },
  {
    label: 'Campaigns',
    to: ROUTES.talentCampaigns,
    icon: Megaphone,
    roles: TALENT_ONLY,
  },
  // Staff (admin / super admin / campaign manager) items. Gated to
  // STAFF_ROLES so talent never sees the platform sections.
  {
    label: 'Dashboard',
    to: ROUTES.dashboard,
    icon: LayoutDashboard,
    roles: STAFF_ROLES,
  },
  {
    label: 'Campaigns',
    to: ROUTES.campaigns,
    icon: Megaphone,
    roles: STAFF_ROLES,
  },
  { label: 'Brands', to: ROUTES.brands, icon: Building2, roles: ADMIN_ROLES },
  { label: 'Humans', to: ROUTES.humans, icon: Users, roles: ADMIN_ROLES },
  {
    label: 'Payment',
    to: ROUTES.payment,
    icon: CreditCard,
    roles: ADMIN_ROLES,
  },
  { label: 'Reports', to: ROUTES.reports, icon: FileText, roles: ADMIN_ROLES },
  {
    label: 'Notifications',
    to: ROUTES.notifications,
    icon: Bell,
    roles: STAFF_ROLES,
    showBadge: true,
  },
  {
    label: 'Settings',
    to: ROUTES.settings,
    icon: Settings,
    roles: STAFF_ROLES,
  },
]

const platformNavItems: ReadonlyArray<NavItem> = [
  {
    label: 'Platform Settings',
    to: ROUTES.platformSettings,
    icon: Shield,
    roles: SUPER_ADMIN_ONLY,
  },
  { label: 'Users', to: ROUTES.users, icon: UserCog, roles: SUPER_ADMIN_ONLY },
]

function filterByRole(items: ReadonlyArray<NavItem>, role: Role | null) {
  if (!role) return []
  return items.filter((item) => item.roles.includes(role))
}

function useSidebarCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const stored = window.localStorage.getItem(SIDEBAR_LS_KEY)
    if (stored === 'true') return true
    if (stored === 'false') return false
    return window.innerWidth < DESKTOP_BREAKPOINT
  })

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev
      window.localStorage.setItem(SIDEBAR_LS_KEY, String(next))
      return next
    })
  }, [])

  return [collapsed, toggle]
}

function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null
  const display = count > 99 ? '99+' : String(count)
  return (
    <span
      aria-label={`${count} unresolved`}
      className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-destructive-foreground tabular-nums"
    >
      {display}
    </span>
  )
}

function NavItemLink({
  item,
  collapsed,
  onNavigate,
  notificationCount,
}: {
  item: NavItem
  collapsed: boolean
  onNavigate?: () => void
  notificationCount: number
}) {
  const location = useLocation()
  const isActive = location.pathname === item.to
  const Icon = item.icon
  const badgeCount = item.showBadge ? notificationCount : 0

  const link = (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'relative flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium no-underline transition-colors',
        collapsed && 'justify-center px-2',
        isActive
          ? 'bg-(--sidebar-item-active-bg) text-(--sidebar-text-active) before:absolute before:left-0 before:h-5 before:w-0.75 before:rounded-r-full before:bg-[var(--sidebar-active-bar)]'
          : 'text-(--sidebar-text) hover:bg-(--sidebar-item-hover-bg) hover:text-(--sidebar-text-active)',
      )}
    >
      <Icon aria-hidden className="size-5" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && <NavBadge count={badgeCount} />}
      {collapsed && badgeCount > 0 && (
        <span
          aria-hidden
          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive"
        />
      )}
    </Link>
  )

  if (!collapsed) return link

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" align="center" sideOffset={8}>
        {item.label}
        {badgeCount > 0 ? ` (${badgeCount})` : ''}
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarHeader({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle?: () => void
}) {
  return (
    <div
      className={cn(
        'flex h-14 items-center border-b border-[var(--sidebar-border)]',
        collapsed ? 'justify-center gap-1 px-1' : 'gap-3 px-4',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground',
          collapsed ? 'size-7 text-xs' : 'size-8 text-sm',
        )}
      >
        S
      </span>
      {!collapsed && (
        <span className="text-sm font-semibold text-[var(--sidebar-text-active)]">
          Scaloo
        </span>
      )}
      {onToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={cn(
            'flex items-center justify-center rounded-md text-(--sidebar-text) transition-colors hover:bg-(--sidebar-item-hover-bg) hover:text-(--sidebar-text-active)',
            collapsed ? 'size-5' : 'ml-auto size-7',
          )}
        >
          {collapsed ? (
            <ChevronRight aria-hidden className="size-3.5" />
          ) : (
            <ChevronLeft aria-hidden className="size-4" />
          )}
        </button>
      )}
    </div>
  )
}

function SidebarFooter({
  collapsed,
  onLogout,
  onHelp,
}: {
  collapsed: boolean
  onLogout: () => void
  onHelp: () => void
}) {
  const { user } = useAuth()
  if (!user) return null

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 border-t border-[var(--sidebar-border)] p-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {getInitials(user.name)}
            </span>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            {user.name} — {ROLE_LABELS[user.role]}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              className="flex size-8 items-center justify-center rounded-md text-(--sidebar-text) hover:bg-(--sidebar-item-hover-bg) hover:text-(--sidebar-text-active)"
            >
              <LogOut aria-hidden className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            Sign out
          </TooltipContent>
        </Tooltip>
      </div>
    )
  }

  return (
    <div className="border-t border-[var(--sidebar-border)] p-3">
      <div className="flex items-center gap-3 px-1 py-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {getInitials(user.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-[13px] font-semibold text-[var(--sidebar-text-active)]">
            {user.name}
          </p>
          <span className="mt-0.5 inline-flex items-center rounded-full bg-(--sidebar-item-active-bg) px-2 py-0.5 text-[10px] font-medium text-[var(--sidebar-text-active)]">
            {ROLE_LABELS[user.role]}
          </span>
        </div>
        <button
          type="button"
          onClick={onHelp}
          aria-label="Help"
          className="flex size-7 items-center justify-center rounded-md text-(--sidebar-text) hover:bg-(--sidebar-item-hover-bg) hover:text-(--sidebar-text-active)"
        >
          <HelpCircle aria-hidden className="size-4" />
        </button>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] font-medium text-(--sidebar-text) transition-colors hover:bg-(--sidebar-item-hover-bg) hover:text-(--sidebar-text-active)"
      >
        <LogOut aria-hidden className="size-4" />
        <span>Sign out</span>
      </button>
    </div>
  )
}

function SidebarBody({
  collapsed,
  onToggle,
  onNavigate,
  onLogout,
  onHelp,
}: {
  collapsed: boolean
  onToggle?: () => void
  onNavigate?: () => void
  onLogout: () => void
  onHelp: () => void
}) {
  const { user } = useAuth()
  const role = user?.role ?? null
  const visibleMain = filterByRole(mainNavItems, role)
  const visiblePlatform = filterByRole(platformNavItems, role)
  const notificationCount = user?.notificationCount ?? 0

  return (
    <>
      <SidebarHeader collapsed={collapsed} onToggle={onToggle} />
      <nav
        aria-label="Primary"
        className={cn(
          'flex flex-1 flex-col gap-1 overflow-y-auto py-4',
          collapsed ? 'px-2' : 'px-3',
        )}
      >
        {visibleMain.map((item) => (
          <NavItemLink
            key={item.to}
            item={item}
            collapsed={collapsed}
            onNavigate={onNavigate}
            notificationCount={notificationCount}
          />
        ))}
        {visiblePlatform.length > 0 && (
          <div
            role="separator"
            className={cn(
              'my-2 border-t border-[var(--sidebar-border)]',
              collapsed ? 'mx-2' : 'mx-3',
            )}
          />
        )}
        {visiblePlatform.map((item) => (
          <NavItemLink
            key={item.to}
            item={item}
            collapsed={collapsed}
            onNavigate={onNavigate}
            notificationCount={notificationCount}
          />
        ))}
      </nav>
      <SidebarFooter
        collapsed={collapsed}
        onLogout={onLogout}
        onHelp={onHelp}
      />
    </>
  )
}

export interface SidebarProps {
  mobileOpen: boolean
  onMobileOpenChange: (open: boolean) => void
}

export default function Sidebar({
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const { logout } = useAuth()
  const [collapsed, toggle] = useSidebarCollapsed()

  const handleHelp = () => {
    // Placeholder until help center is wired up.
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        aria-label="Sidebar navigation"
        data-state={collapsed ? 'collapsed' : 'expanded'}
        className={cn(
          'hidden h-full shrink-0 flex-col overflow-hidden bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] transition-[width] duration-200 [transition-timing-function:ease] md:flex',
          collapsed ? 'md:w-14' : 'md:w-60',
        )}
      >
        <SidebarBody
          collapsed={collapsed}
          onToggle={toggle}
          onLogout={logout}
          onHelp={handleHelp}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="w-72 border-0 bg-[var(--sidebar-bg)] p-0 text-[var(--sidebar-text)]"
          showCloseButton={false}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Primary navigation</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">
            <SidebarBody
              collapsed={false}
              onNavigate={() => onMobileOpenChange(false)}
              onLogout={() => {
                onMobileOpenChange(false)
                logout()
              }}
              onHelp={handleHelp}
            />
          </div>
        </SheetContent>
      </Sheet>
    </TooltipProvider>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useLocation } from '@tanstack/react-router'

import Sidebar from '#/components/layout/sidebar'
import Topbar from '#/components/layout/topbar'

const PAGE_TITLES: Partial<Record<string, string>> = {
  '/': 'Dashboard',
  '/campaigns': 'Campaigns',
  '/campaigns/new': 'New campaign',
  '/campaigns/new/brand': 'Select brand',
  '/campaigns/new/brand/new': 'New brand',
  '/campaigns/new/details': 'Campaign details',
  '/campaigns/new/audience': 'Audience & Geography',
  '/campaigns/new/pipeline': 'Pipeline',
  '/campaigns/new/pipeline/traffic': 'Traffic Pipeline',
  '/campaigns/new/restrictions': 'Restrictions & Budget',
  '/campaigns/new/talent': 'Add Talent',
  '/brands': 'Brands',
  '/humans': 'Humans',
  '/payment': 'Payment',
  '/reports': 'Reports',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/platform-settings': 'Platform Settings',
  '/users': 'Users',
  '/talent/dashboard': 'Dashboard',
  '/talent/campaigns': 'Campaigns',
}

// Topbar breadcrumb label. Explicit map first, then a derived title from the
// last url segment so dynamic routes (/campaigns/$id) don't fall back to the
// brand name. Falls back to "Dashboard" only for the empty path.
function deriveTitle(pathname: string): string {
  const explicit = PAGE_TITLES[pathname]
  if (explicit) return explicit
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return 'Dashboard'
  const last = segments[segments.length - 1] ?? ''
  return last.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
}

export interface PageShellProps {
  children: React.ReactNode
}

export default function PageShell({ children }: PageShellProps) {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const pageTitle = deriveTitle(location.pathname)

  // <main> is now the scroll container (not the window), and it persists
  // across route changes — so reset it to the top whenever the path changes,
  // mirroring the browser's usual scroll-to-top on navigation.
  const mainRef = useRef<HTMLElement>(null)
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    // Lock the shell to the viewport so the sidebar and topbar stay put and
    // only <main> scrolls. min-h-0 on the column lets the scroll area shrink
    // below its content height (flex children otherwise refuse to shrink).
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Topbar
          title={pageTitle}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />
        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6"
        >
          {children}
        </main>
      </div>
    </div>
  )
}

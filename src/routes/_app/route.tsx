import { useEffect } from 'react'
import {
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'

import { ROLES } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import PageShell from '#/components/layout/page-shell'
import AppShellSkeleton from '#/components/layout/app-shell-skeleton'
import { useAuth } from '#/hooks/useAuth'

export const Route = createFileRoute('/_app')({
  component: AuthLayout,
})

// Talent users live entirely under /talent/*; admins / managers live on the
// rest of the platform. Both share this shell (sidebar + topbar), but each
// role is fenced into its own section.
const TALENT_PREFIX = '/talent'

function AuthLayout() {
  const { isAuthenticated, isHydrated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isTalent = user?.role === ROLES.talent
  const onTalentRoute = location.pathname.startsWith(TALENT_PREFIX)

  useEffect(() => {
    if (!isHydrated) return
    if (!isAuthenticated) {
      navigate({ to: '/login', replace: true })
      return
    }
    // Talent on a non-talent page → send to their dashboard.
    if (isTalent && !onTalentRoute) {
      navigate({ to: ROUTES.talentDashboard, replace: true })
      return
    }
    // Non-talent on a talent page → send to the platform dashboard.
    if (!isTalent && onTalentRoute) {
      navigate({ to: ROUTES.dashboard, replace: true })
    }
  }, [isHydrated, isAuthenticated, isTalent, onTalentRoute, navigate])

  // Cover the redirect race so we never flash the wrong section's content.
  const misrouted =
    isAuthenticated &&
    ((isTalent && !onTalentRoute) || (!isTalent && onTalentRoute))

  if (!isHydrated || !isAuthenticated || misrouted) {
    return <AppShellSkeleton />
  }

  return (
    <PageShell>
      <Outlet />
    </PageShell>
  )
}

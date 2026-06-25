import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'

import type { Role } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import { useAuth } from '#/hooks/useAuth'

export interface RoleGuardProps {
  allowedRoles: ReadonlyArray<Role>
  redirectTo?: string
  fallback?: React.ReactNode
  children: React.ReactNode
}

export default function RoleGuard({
  allowedRoles,
  redirectTo = ROUTES.dashboard,
  fallback = null,
  children,
}: RoleGuardProps) {
  const { role, isHydrated } = useAuth()
  const navigate = useNavigate()
  const allowed = role !== null && allowedRoles.includes(role)

  useEffect(() => {
    if (isHydrated && !allowed) {
      navigate({ to: redirectTo, replace: true })
    }
  }, [isHydrated, allowed, navigate, redirectTo])

  if (!isHydrated || !allowed) return <>{fallback}</>

  return <>{children}</>
}

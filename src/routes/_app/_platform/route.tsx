import { useEffect } from 'react'
import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router'

import { ROLES } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import { useAuth } from '#/hooks/useAuth'

export const Route = createFileRoute('/_app/_platform')({
  component: PlatformLayout,
})

function PlatformLayout() {
  const { role, isHydrated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isHydrated && role !== ROLES.super_admin) {
      navigate({ to: ROUTES.dashboard, replace: true })
    }
  }, [isHydrated, role, navigate])

  if (!isHydrated || role !== ROLES.super_admin) {
    return null
  }

  return <Outlet />
}

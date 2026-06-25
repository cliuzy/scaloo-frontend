import { useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { useAuth } from '#/hooks/useAuth'
import { talentCampaignsForUser } from '#/data/talent-assignments'
import {
  ActiveCampaignsSection,
  PastCampaignsSection,
  TalentCampaignsEmptyState,
} from '#/components/talent/talent-campaign-sections'

export const Route = createFileRoute('/_app/talent/dashboard')({
  component: TalentDashboard,
})

function firstNameOf(fullName: string | undefined): string {
  if (!fullName) return 'there'
  // Use `||` so whitespace-only names (which trim to "") still fall through
  // to the friendly fallback — `??` doesn't catch empty strings.
  return fullName.trim().split(/\s+/)[0] || 'there'
}

function TalentDashboard() {
  const { user } = useAuth()
  const firstName = firstNameOf(user?.name)
  const userId = user?.id ?? 'anonymous'

  const { active, past } = useMemo(
    () => talentCampaignsForUser(userId),
    [userId],
  )
  const hasAny = active.length > 0 || past.length > 0

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="heading-xl m-0">Hello, {firstName}</h1>
        <p className="body-md m-0 mt-1 text-muted-foreground">
          {active.length > 0
            ? `You're running ${active.length} active campaign${active.length === 1 ? '' : 's'} today.`
            : 'No active campaigns at the moment.'}
        </p>
      </header>

      {!hasAny && <TalentCampaignsEmptyState />}

      {active.length > 0 && (
        <ActiveCampaignsSection campaigns={active} userId={userId} />
      )}

      {past.length > 0 && (
        <PastCampaignsSection campaigns={past} userId={userId} />
      )}
    </div>
  )
}

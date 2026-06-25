import { useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { useAuth } from '#/hooks/useAuth'
import { talentCampaignsForUser } from '#/data/talent-assignments'
import {
  ActiveCampaignsSection,
  PastCampaignsSection,
  TalentCampaignsEmptyState,
} from '#/components/talent/talent-campaign-sections'

export const Route = createFileRoute('/_app/talent/campaigns')({
  component: TalentCampaigns,
})

function TalentCampaigns() {
  const { user } = useAuth()
  const userId = user?.id ?? 'anonymous'

  const { active, past } = useMemo(
    () => talentCampaignsForUser(userId),
    [userId],
  )
  const hasAny = active.length > 0 || past.length > 0

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="heading-xl m-0">My Campaigns</h1>
        <p className="body-md m-0 mt-1 text-muted-foreground">
          Every campaign you&apos;re assigned to, active and past.
        </p>
      </header>

      {!hasAny && <TalentCampaignsEmptyState />}

      {active.length > 0 && (
        <ActiveCampaignsSection
          campaigns={active}
          userId={userId}
          collapsible={false}
        />
      )}

      {past.length > 0 && (
        <PastCampaignsSection campaigns={past} userId={userId} defaultOpen />
      )}
    </div>
  )
}

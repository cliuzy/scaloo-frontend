import { useMemo } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Megaphone, Plus } from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import { QUERY_KEYS } from '#/constants/QUERY_KEYS'
import { api } from '#/integrations/api'
import { Button } from '#/components/ui/button'
import EmptyState from '#/components/shared/empty-state'
import CampaignsTable from '#/components/tables/campaigns/campaigns-table'
import type { Campaign } from '#/data/campaigns'

export const Route = createFileRoute('/_app/campaigns/')({
  component: CampaignsListPage,
})

function CampaignsListPage() {
  const campaignsQuery = useQuery({
    queryKey: QUERY_KEYS.campaigns.list(),
    queryFn: () => api.campaigns.list(),
  })

  // Same stub actions as the dashboard table — Edit/Close/Delete modals will
  // come in their own ticket.
  const campaignActions = useMemo(
    () => ({
      onEdit: (campaign: Campaign) =>
        console.warn('Edit campaign:', campaign.id),
      onClose: (campaign: Campaign) =>
        console.warn('Close campaign:', campaign.id),
      onDelete: (campaign: Campaign) =>
        console.warn('Delete campaign:', campaign.id),
    }),
    [],
  )

  const campaigns = campaignsQuery.data ?? []
  const hasNoCampaigns = !campaignsQuery.isPending && campaigns.length === 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading-xl m-0">Campaigns</h1>
        <Button asChild size="sm">
          <Link to={ROUTES.campaignsNew}>
            <Plus aria-hidden className="size-4" />
            Create campaign
          </Link>
        </Button>
      </div>

      {hasNoCampaigns ? (
        <EmptyState
          icon={Megaphone}
          heading="No campaigns yet"
          body="Get started by creating your first campaign."
          action={
            <Button asChild>
              <Link to={ROUTES.campaignsNew}>
                <Plus aria-hidden className="size-4" />
                Create your first campaign
              </Link>
            </Button>
          }
        />
      ) : (
        <CampaignsTable campaigns={campaigns} actions={campaignActions} />
      )}
    </div>
  )
}

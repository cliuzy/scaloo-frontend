import { useMemo } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Megaphone, Plus } from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import { QUERY_KEYS } from '#/constants/QUERY_KEYS'
import { api } from '#/integrations/api'
import { formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import EmptyState from '#/components/shared/empty-state'
import MetricTile from '#/components/shared/metric-tile'
import CampaignsTable from '#/components/tables/campaigns/campaigns-table'
import CyclesTable from '#/components/tables/cycles/cycles-table'
import type { Campaign } from '#/data/campaigns'
import type { Cycle } from '#/data/cycles'

export const Route = createFileRoute('/_app/')({
  component: DashboardPage,
})

function formatCount(value: number): string {
  return new Intl.NumberFormat('en-NG').format(value)
}

function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: QUERY_KEYS.dashboard.summary(),
    queryFn: () => api.dashboard.summary(),
  })
  const campaignsQuery = useQuery({
    queryKey: QUERY_KEYS.campaigns.list(),
    queryFn: () => api.campaigns.list(),
  })
  const cyclesQuery = useQuery({
    queryKey: QUERY_KEYS.cycles.list(),
    queryFn: () => api.cycles.list(),
  })

  const campaignActions = useMemo(
    () => ({
      // TODO: open EditCampaignModal — separate ticket
      onEdit: (campaign: Campaign) =>
        console.warn('Edit campaign:', campaign.id),
      // TODO: open CloseCampaignConfirmModal — separate ticket
      onClose: (campaign: Campaign) =>
        console.warn('Close campaign:', campaign.id),
      // TODO: open DeleteCampaignConfirmModal — separate ticket
      onDelete: (campaign: Campaign) =>
        console.warn('Delete campaign:', campaign.id),
    }),
    [],
  )

  const cycleActions = useMemo(
    () => ({
      onEdit: (cycle: Cycle) => console.warn('Edit cycle:', cycle.id),
      onClose: (cycle: Cycle) => console.warn('Close cycle:', cycle.id),
      onDelete: (cycle: Cycle) => console.warn('Delete cycle:', cycle.id),
    }),
    [],
  )

  const summary = summaryQuery.data
  const campaigns = campaignsQuery.data ?? []
  const cycles = cyclesQuery.data ?? []
  const hasNoCampaigns = !campaignsQuery.isPending && campaigns.length === 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading-xl m-0">Dashboard</h1>
        <Button asChild size="sm">
          <Link to={ROUTES.campaignsNew}>
            <Plus aria-hidden className="size-4" />
            Create campaign
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <MetricTile
          label="Budget allocated"
          value={summary ? formatNgn(summary.budgetAllocated) : ''}
          isPending={summaryQuery.isPending}
        />
        <MetricTile
          label="Budget spend"
          value={summary ? formatNgn(summary.budgetSpend) : ''}
          delta={summary?.budgetSpendDelta}
          isPending={summaryQuery.isPending}
        />
        <MetricTile
          label="Humans engaged"
          value={summary ? formatCount(summary.humansEngaged) : ''}
          delta={summary?.humansEngagedDelta}
          isPending={summaryQuery.isPending}
        />
        <MetricTile
          label="Total conversions"
          value={summary ? formatCount(summary.totalConversions) : ''}
          delta={summary?.conversionsDelta}
          isPending={summaryQuery.isPending}
        />
        <MetricTile
          label="Avg. cycles / campaign"
          value={summary ? summary.avgCyclesPerCampaign.toFixed(1) : ''}
          isPending={summaryQuery.isPending}
        />
      </div>

      <Tabs defaultValue="campaigns">
        <TabsList>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="cycles">Cycles</TabsTrigger>
        </TabsList>
        <TabsContent value="campaigns" className="mt-4">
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
        </TabsContent>
        <TabsContent value="cycles" className="mt-4">
          {hasNoCampaigns ? (
            <EmptyState
              icon={Megaphone}
              heading="No cycles yet"
              body="Cycles appear once you've created a campaign."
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
            <CyclesTable cycles={cycles} actions={cycleActions} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

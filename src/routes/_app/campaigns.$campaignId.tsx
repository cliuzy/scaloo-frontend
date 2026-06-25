import { useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, BarChart3, CircleDot, FileBarChart } from 'lucide-react'
import { toast } from 'sonner'

import { QUERY_KEYS } from '#/constants/QUERY_KEYS'
import { ROLES } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import { api } from '#/integrations/api'
import { useAuth } from '#/hooks/useAuth'
import { cn, formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import MetricTile from '#/components/shared/metric-tile'
import CampaignHeader from '#/components/campaign-detail/campaign-header'
import CycleTabs from '#/components/campaign-detail/cycle-tabs'
import DateRangeFilter from '#/components/campaign-detail/date-range-filter'
import type { DateRangePreset } from '#/components/campaign-detail/date-range-filter'
import StateControls, {
  deriveControlState,
} from '#/components/campaign-detail/state-controls'
import DestinationFilterTabs from '#/components/campaign-detail/destination-filter-tabs'
import AdvocatesTable from '#/components/campaign-detail/advocates-table'
import LeadsSection from '#/components/campaign-detail/leads-section'
import StartCampaignModal from '#/components/campaign-detail/start-campaign-modal'
import EndCycleModal from '#/components/campaign-detail/end-cycle-modal'
import FinalisePayoutsModal from '#/components/campaign-detail/finalise-payouts-modal'
import RemoveAdvocateModal from '#/components/campaign-detail/remove-advocate-modal'
import NewCycleModal from '#/components/campaign-detail/new-cycle-modal'
import CampaignSettingsDrawer from '#/components/campaign-detail/campaign-settings-drawer'
import type { Campaign } from '#/data/campaigns'
import type { Cycle } from '#/data/cycles'
import { destinationsForCampaign } from '#/data/campaign-destinations'
import { advocatesForCycle } from '#/data/campaign-advocates'
import type { CampaignAdvocate } from '#/data/campaign-advocates'
import { leadsForCycle } from '#/data/campaign-leads'

export const Route = createFileRoute('/_app/campaigns/$campaignId')({
  component: CampaignDetailPage,
})

const ADMIN_ROLE_SET: ReadonlySet<string> = new Set([
  ROLES.super_admin,
  ROLES.admin,
])

// Campaign-Manager users see "own" campaigns only. We don't have ownership on
// the mock data yet, so we deterministically slice the list per user id so the
// switcher actually differs by role for demo purposes.
function visibleCampaignsForUser(
  allCampaigns: ReadonlyArray<Campaign>,
  userId: string | null,
  role: string | null,
): ReadonlyArray<Campaign> {
  if (!role || ADMIN_ROLE_SET.has(role)) return allCampaigns
  // Show roughly half the campaigns to a Campaign Manager — pick a stable
  // subset keyed off the user id so it doesn't flip between renders.
  const seed =
    userId
      ?.split('')
      .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0) ?? 0
  return allCampaigns.filter((_, idx) => (idx + seed) % 2 === 0)
}

function daysBetween(startIso: string, endIso: string): number {
  return Math.max(
    0,
    Math.round(
      (new Date(endIso).getTime() - new Date(startIso).getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  )
}

function CampaignNotFound({ campaignId }: { campaignId: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <h2 className="heading-lg">Campaign not found</h2>
      <p className="body-md mt-2 max-w-md text-muted-foreground">
        We couldn&apos;t find{' '}
        <code className="font-mono text-[13px]">{campaignId}</code>. It may have
        been deleted, or you may not have access.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to={ROUTES.dashboard}>
          <ArrowLeft aria-hidden className="size-4" />
          Back to dashboard
        </Link>
      </Button>
    </div>
  )
}

function CampaignDetailPage() {
  const { campaignId } = Route.useParams()
  const { user } = useAuth()

  const campaignsQuery = useQuery({
    queryKey: QUERY_KEYS.campaigns.list(),
    queryFn: () => api.campaigns.list(),
  })
  const cyclesQuery = useQuery({
    queryKey: QUERY_KEYS.cycles.list(),
    queryFn: () => api.cycles.list(),
  })

  const allCampaigns = campaignsQuery.data ?? []
  const allCycles = cyclesQuery.data ?? []
  const campaign = allCampaigns.find((c) => c.id === campaignId) ?? null

  const cycles = useMemo(
    () => allCycles.filter((c) => c.campaignId === campaignId),
    [allCycles, campaignId],
  )

  // Active cycle defaults to the first non-closed one, falling back to the
  // latest cycle (which will be the most informative for closed campaigns).
  const defaultCycleId = useMemo(() => {
    if (cycles.length === 0) return null
    const open = cycles.find((c) => c.status !== 'closed')
    return (open ?? cycles[cycles.length - 1]).id
  }, [cycles])

  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null)
  const activeCycleId = selectedCycleId ?? defaultCycleId
  const activeCycle = cycles.find((c) => c.id === activeCycleId) ?? null

  const [dateRange, setDateRange] = useState<DateRangePreset>('today')
  const [destinationFilter, setDestinationFilter] = useState<string | null>(
    null,
  )
  const [startModalOpen, setStartModalOpen] = useState(false)
  const [endCycleModalOpen, setEndCycleModalOpen] = useState(false)
  const [finaliseModalOpen, setFinaliseModalOpen] = useState(false)
  const [removeAdvocate, setRemoveAdvocate] = useState<CampaignAdvocate | null>(
    null,
  )
  const [newCycleOpen, setNewCycleOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const destinations = useMemo(
    () => destinationsForCampaign(campaignId),
    [campaignId],
  )

  const advocates = useMemo(
    () => (activeCycle ? advocatesForCycle(activeCycle.id) : []),
    [activeCycle],
  )
  const visibleAdvocates = useMemo(() => {
    if (!destinationFilter) return advocates
    return advocates.filter((a) => a.destinationId === destinationFilter)
  }, [advocates, destinationFilter])

  const leads = useMemo(
    () => (activeCycle ? leadsForCycle(activeCycle.id) : []),
    [activeCycle],
  )

  // Start Campaign modal runs its checklist against Cycle 1 specifically —
  // even if the user is looking at a later cycle in the UI, the gate is on
  // the first cycle (the one budgets get allocated against on start).
  const cycle1 = useMemo<Cycle | null>(() => {
    if (cycles.length === 0) return null
    return cycles.find((c) => c.cycleNo === 1) ?? cycles[0]
  }, [cycles])
  const cycle1Advocates = useMemo(
    () => (cycle1 ? advocatesForCycle(cycle1.id) : []),
    [cycle1],
  )

  // New Cycle modal needs the "previous" cycle to inherit from — that's the
  // most recently closed cycle, falling back to the active cycle (and to null
  // when the campaign has no cycles yet).
  const previousCycleForNewModal = useMemo<Cycle | null>(() => {
    if (cycles.length === 0) return null
    const closed = cycles.filter((c) => c.status === 'closed')
    if (closed.length > 0) {
      return closed.reduce((latest, c) =>
        new Date(c.endDate) > new Date(latest.endDate) ? c : latest,
      )
    }
    return activeCycle ?? cycles[cycles.length - 1]
  }, [cycles, activeCycle])
  const previousAdvocatesForNewModal = useMemo(
    () =>
      previousCycleForNewModal
        ? advocatesForCycle(previousCycleForNewModal.id)
        : [],
    [previousCycleForNewModal],
  )

  // Switcher dropdown is scoped by role — Admin sees all, Campaign Manager
  // sees their own. Detail-page deep-links are unchanged (no route guard).
  const switcherCampaigns = useMemo(
    () =>
      visibleCampaignsForUser(
        allCampaigns,
        user?.id ?? null,
        user?.role ?? null,
      ),
    [allCampaigns, user?.id, user?.role],
  )

  if (!campaignsQuery.isPending && !campaign) {
    return <CampaignNotFound campaignId={campaignId} />
  }

  if (!campaign || !activeCycle) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="body-md text-muted-foreground">Loading campaign…</p>
      </div>
    )
  }

  const controlState = deriveControlState(campaign, activeCycle)

  // Metric-tile derivations. Conversions are derived from spend/CPA because
  // mock cycles don't carry a real conversions field yet.
  const conversions = Math.round(
    activeCycle.totalSpend / Math.max(activeCycle.avgCpa, 1),
  )
  const today = new Date()
  const cycleEnd = new Date(activeCycle.endDate)
  const cycleStart = new Date(activeCycle.startDate)
  const daysRemaining =
    activeCycle.status === 'closed'
      ? daysBetween(activeCycle.startDate, activeCycle.endDate)
      : Math.max(
          0,
          Math.round(
            (cycleEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
          ),
        )
  const daysLabel = activeCycle.status === 'closed' ? 'Days run' : 'Days left'
  const kpbBudget = Math.round(activeCycle.totalBudget * 0.1)
  const kpbAvailable = kpbBudget - leads.reduce((sum, l) => sum + l.kpbBonus, 0)

  return (
    <div className="flex flex-col gap-6">
      <CampaignHeader
        campaign={campaign}
        switcherCampaigns={switcherCampaigns}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CycleTabs
        cycles={cycles}
        activeCycleId={activeCycle.id}
        onSelectCycle={setSelectedCycleId}
        onAddCycle={() => setNewCycleOpen(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        <StateControls
          state={controlState}
          onStartCampaign={() => setStartModalOpen(true)}
          onEndCycle={() => setEndCycleModalOpen(true)}
          onFinalisePayouts={() => setFinaliseModalOpen(true)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <MetricTile
          label="Budget Allocated"
          value={formatNgn(activeCycle.totalBudget)}
        />
        <MetricTile
          label="Budget Spend"
          value={formatNgn(activeCycle.totalSpend)}
        />
        <MetricTile label="Humans" value={activeCycle.humans.toString()} />
        <MetricTile
          label={
            <span className="inline-flex items-center gap-1.5">
              Conversions
              <span
                aria-label="Real-time updates active"
                title="Real-time updates active"
                className="relative inline-flex"
              >
                <CircleDot
                  aria-hidden
                  className="size-3 text-(--status-active-text) motion-safe:animate-pulse"
                />
              </span>
            </span>
          }
          value={conversions.toLocaleString('en-NG')}
        />
        <MetricTile label={daysLabel} value={daysRemaining.toString()} />
        {campaign.pipelineType === 'lead' && (
          <MetricTile
            className={cn('lg:col-span-1')}
            label="KPB Budget / Available"
            value={`${formatNgn(kpbBudget)} / ${formatNgn(Math.max(0, kpbAvailable))}`}
          />
        )}
      </div>

      {campaign.pipelineType === 'traffic' && (
        <div className="flex items-center justify-between gap-3">
          <DestinationFilterTabs
            destinations={destinations}
            value={destinationFilter}
            onChange={setDestinationFilter}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toast.info('Performance Update modal — coming soon')}
          >
            <FileBarChart aria-hidden className="size-3.5" />
            Performance Update
          </Button>
        </div>
      )}

      <AdvocatesTable
        advocates={visibleAdvocates}
        pipelineType={campaign.pipelineType}
        onRemoveAdvocate={setRemoveAdvocate}
      />

      {campaign.pipelineType === 'lead' && (
        <LeadsSection leads={leads} advocates={advocates} />
      )}

      <div className="text-[11px] text-muted-foreground">
        Cycle range: {new Date(cycleStart).toLocaleDateString('en-NG')} —{' '}
        {new Date(cycleEnd).toLocaleDateString('en-NG')} ·{' '}
        <span className="inline-flex items-center gap-1">
          <BarChart3 aria-hidden className="size-3" />
          Aggregated for {dateRange}
        </span>
      </div>

      <StartCampaignModal
        open={startModalOpen}
        onOpenChange={setStartModalOpen}
        campaign={campaign}
        cycle1={cycle1}
        cycle1Advocates={cycle1Advocates}
      />

      <EndCycleModal
        open={endCycleModalOpen}
        onOpenChange={setEndCycleModalOpen}
        cycle={activeCycle}
      />

      <FinalisePayoutsModal
        open={finaliseModalOpen}
        onOpenChange={setFinaliseModalOpen}
        cycle={activeCycle}
        advocates={advocates}
      />

      <RemoveAdvocateModal
        open={removeAdvocate !== null}
        onOpenChange={(next) => {
          if (!next) setRemoveAdvocate(null)
        }}
        advocate={removeAdvocate}
      />

      <NewCycleModal
        open={newCycleOpen}
        onOpenChange={setNewCycleOpen}
        campaign={campaign}
        previousCycle={previousCycleForNewModal}
        previousAdvocates={previousAdvocatesForNewModal}
      />

      <CampaignSettingsDrawer
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        campaign={campaign}
      />
    </div>
  )
}

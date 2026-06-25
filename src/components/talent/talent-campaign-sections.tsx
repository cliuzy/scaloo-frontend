import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, ClipboardList, Inbox, Link2 } from 'lucide-react'

import { talentStatsFor } from '#/data/talent-assignments'
import type { TalentStats } from '#/data/talent-assignments'
import { MOCK_CYCLES } from '#/data/cycles'
import type { Campaign } from '#/data/campaigns'
import type { Cycle } from '#/data/cycles'
import { Button } from '#/components/ui/button'
import { cn, formatDate, formatNgn } from '#/lib/utils'

// Shared talent campaign-list pieces, used by both the talent dashboard and
// the talent campaigns page so the cards/rows stay in sync.

function activeCycleFor(campaign: Campaign): Cycle | null {
  const candidates = MOCK_CYCLES.filter((c) => c.campaignId === campaign.id)
  if (candidates.length === 0) return null
  const open = candidates.find((c) => c.status !== 'closed')
  return open ?? candidates[candidates.length - 1]
}

function daysLeftFromIso(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now()
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)))
}

function PipelineBadge({ type }: { type: Campaign['pipelineType'] }) {
  const Icon = type === 'traffic' ? Link2 : ClipboardList
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
        type === 'traffic'
          ? 'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)'
          : 'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text)',
      )}
    >
      <Icon aria-hidden className="size-3" />
      {type === 'traffic' ? 'Traffic' : 'Lead'}
    </span>
  )
}

const PAYMENT_LABELS: Record<TalentStats['paymentStatus'], string> = {
  pending: 'Pending',
  approved: 'Approved',
  paid: 'Paid',
  failed: 'Failed',
  forfeited: 'Forfeited',
}

const PAYMENT_CLASSES: Record<TalentStats['paymentStatus'], string> = {
  pending:
    'border-(--status-pending-border) bg-(--status-pending-bg) text-(--status-pending-text)',
  approved:
    'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)',
  paid: 'border-(--status-paid-border) bg-(--status-paid-bg) text-(--status-paid-text)',
  failed:
    'border-(--status-failed-border) bg-(--status-failed-bg) text-(--status-failed-text)',
  forfeited:
    'border-(--status-forfeited-border) bg-(--status-forfeited-bg) text-(--status-forfeited-text)',
}

function PaymentStatusBadge({
  status,
}: {
  status: TalentStats['paymentStatus']
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
        PAYMENT_CLASSES[status],
      )}
    >
      {PAYMENT_LABELS[status]}
    </span>
  )
}

function ActiveCampaignCard({
  campaign,
  userId,
}: {
  campaign: Campaign
  userId: string
}) {
  const stats = useMemo(
    () => talentStatsFor(campaign, userId),
    [campaign, userId],
  )
  const cycle = useMemo(() => activeCycleFor(campaign), [campaign])
  const daysLeft = cycle ? daysLeftFromIso(cycle.endDate) : 0
  // Treat overdue active cycles as Ended too — otherwise stale data shows
  // "0 days left" instead of the closed badge.
  const cycleEnded =
    !cycle ||
    cycle.status === 'closed' ||
    new Date(cycle.endDate).getTime() <= Date.now()

  return (
    <article className="flex h-full snap-start flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <header className="space-y-1">
        <h3 className="m-0 truncate text-[15px] font-semibold text-foreground">
          {campaign.name}
        </h3>
        <p className="body-sm m-0 truncate">{campaign.brand}</p>
      </header>

      <div className="flex flex-wrap items-center gap-1.5">
        {cycle && (
          <span className="inline-flex items-center rounded-full border border-border bg-(--surface-muted) px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            Cycle {cycle.cycleNo}
          </span>
        )}
        {cycleEnded ? (
          <span className="inline-flex items-center rounded-full border border-(--status-closed-border) bg-(--status-closed-bg) px-2 py-0.5 text-[11px] font-medium text-(--status-closed-text)">
            Ended
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-(--status-pending-border) bg-(--status-pending-bg) px-2 py-0.5 text-[11px] font-medium tabular-nums text-(--status-pending-text)">
            {daysLeft} day{daysLeft === 1 ? '' : 's'} left
          </span>
        )}
        <PipelineBadge type={campaign.pipelineType} />
      </div>

      <dl className="m-0 grid grid-cols-2 gap-3">
        <div>
          <dt className="body-sm m-0">My Conversions</dt>
          <dd className="m-0 mt-0.5 text-base font-semibold tabular-nums text-foreground">
            {stats.conversionsToday}
          </dd>
          <p className="body-sm m-0 mt-0.5 text-[11px]">today</p>
        </div>
        <div>
          <dt className="body-sm m-0">Estimated Earnings</dt>
          <dd className="m-0 mt-0.5 text-base font-semibold tabular-nums text-foreground">
            {formatNgn(stats.estimatedEarnings)}
          </dd>
          <p className="body-sm m-0 mt-0.5 text-[11px]">Final at cycle end</p>
        </div>
      </dl>

      <div className="mt-auto pt-1">
        {cycle ? (
          <Button asChild size="sm" className="w-full">
            <Link to="/talent/cycles/$cid" params={{ cid: cycle.id }}>
              View Campaign
            </Link>
          </Button>
        ) : (
          <Button size="sm" className="w-full" disabled>
            View Campaign
          </Button>
        )}
      </div>
    </article>
  )
}

function PastCampaignRow({
  campaign,
  userId,
}: {
  campaign: Campaign
  userId: string
}) {
  const stats = useMemo(
    () => talentStatsFor(campaign, userId),
    [campaign, userId],
  )
  return (
    <li className="grid items-center gap-2 border-b border-border px-3 py-2 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,200px)_minmax(0,140px)_minmax(0,110px)]">
      <p className="m-0 truncate text-sm font-medium text-foreground">
        {campaign.name}
        <span className="ml-2 text-[12px] font-normal text-muted-foreground">
          {campaign.brand}
        </span>
      </p>
      <p className="m-0 truncate text-[12px] tabular-nums text-muted-foreground">
        {formatDate(campaign.startDate)} → {formatDate(campaign.endDate)}
      </p>
      <p className="m-0 truncate text-sm font-semibold tabular-nums text-foreground">
        {formatNgn(stats.finalEarnings)}
      </p>
      <PaymentStatusBadge status={stats.paymentStatus} />
    </li>
  )
}

export function ActiveCampaignsSection({
  campaigns,
  userId,
  collapsible = true,
}: {
  campaigns: ReadonlyArray<Campaign>
  userId: string
  // The dashboard collapses to 3 with a Show more toggle; the campaigns page
  // shows them all.
  collapsible?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const visible = collapsible && !expanded ? campaigns.slice(0, 3) : campaigns
  const hasOverflow = collapsible && campaigns.length > 3

  return (
    <section className="space-y-3">
      <header className="flex items-center justify-between gap-2">
        <h2 className="heading-md m-0">Your Active Campaigns</h2>
        {hasOverflow && !expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="text-[13px] font-medium text-primary hover:underline"
          >
            Show more
            <ChevronRight aria-hidden className="ml-0.5 inline size-3" />
          </button>
        )}
        {hasOverflow && expanded && (
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="text-[13px] font-medium text-primary hover:underline"
          >
            Show less
          </button>
        )}
      </header>

      {/* Single tree: mobile snap-carousel, sm+ 2-up grid, lg+ 3-up grid.
          Display mode flips via responsive utilities so we don't mount each
          card twice. */}
      <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {visible.map((campaign) => (
          <div
            key={campaign.id}
            className="w-[280px] shrink-0 snap-start sm:w-auto"
          >
            <ActiveCampaignCard campaign={campaign} userId={userId} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function PastCampaignsSection({
  campaigns,
  userId,
  defaultOpen = false,
}: {
  campaigns: ReadonlyArray<Campaign>
  userId: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  if (campaigns.length === 0) return null

  return (
    <section className="rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <ChevronRight
            aria-hidden
            className={cn(
              'size-4 text-muted-foreground transition-transform',
              open && 'rotate-90',
            )}
          />
          <span className="text-sm font-semibold text-foreground">
            Past Campaigns
          </span>
          <span className="inline-flex items-center rounded-full border border-border bg-(--surface-muted) px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
            {campaigns.length}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {open ? 'Hide' : 'View'}
        </span>
      </button>
      {open && (
        <ul className="m-0 list-none border-t border-border p-0">
          {campaigns.map((campaign) => (
            <PastCampaignRow
              key={campaign.id}
              campaign={campaign}
              userId={userId}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export function TalentCampaignsEmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-border bg-(--surface-muted) px-6 py-12 text-center">
      <div
        aria-hidden
        className="mx-auto flex size-12 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm"
      >
        <Inbox className="size-5" />
      </div>
      <h2 className="heading-md mt-4 mb-1">
        You haven&apos;t been assigned to any campaigns yet.
      </h2>
      <p className="body-sm m-0">
        Your campaign manager will notify you when one starts.
      </p>
    </div>
  )
}

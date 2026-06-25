import { useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowLeft,
  ChevronRight,
  CircleDot,
  ClipboardList,
  Copy,
  Link2,
  MessageSquareShare,
  Share2,
} from 'lucide-react'
import { toast } from 'sonner'

import { ROUTES } from '#/constants/ROUTES'
import { useAuth } from '#/hooks/useAuth'
import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import type { Campaign } from '#/data/campaigns'
import { MOCK_CYCLES } from '#/data/cycles'
import type { Cycle } from '#/data/cycles'
import {
  talentAdvocateRowFor,
  talentDestinationsForCampaign,
  talentLeadsForCycle,
  talentStatsFor,
} from '#/data/talent-assignments'
import type {
  TalentAdvocateView,
  TalentDestinationView,
  TalentLeadView,
} from '#/data/talent-assignments'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Popover, PopoverAnchor, PopoverContent } from '#/components/ui/popover'
import StatusBadge from '#/components/shared/status-badge'
import { cn, formatDate, formatNgn } from '#/lib/utils'

export const Route = createFileRoute('/_app/talent/cycles/$cid')({
  component: TalentCyclePage,
})

// ─── helpers ───────────────────────────────────────────────────────────────

function stableHash(input: string): number {
  return Array.from(input).reduce(
    (acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0,
    11,
  )
}

interface MyConversionStats {
  totalThisCycle: number
  today: number
  estimatedEarnings: number
  costPerConversion: number
  costCap: number
}

function buildMyConversionStats(
  advocate: TalentAdvocateView,
): MyConversionStats {
  const seed = stableHash(advocate.id)
  // Number of conversions across the whole cycle, with a fraction landing
  // "today" so the live tile has something to show.
  const totalThisCycle = 8 + (seed % 28)
  const today = 1 + (seed % 5)
  const estimatedEarnings = Math.round(advocate.totalEarned * 0.85)
  const costPerConversion = Math.max(
    1,
    Math.round(advocate.totalEarned / Math.max(totalThisCycle, 1)),
  )
  return {
    totalThisCycle,
    today,
    estimatedEarnings,
    costPerConversion,
    costCap: advocate.maxCpa,
  }
}

interface DestinationStat {
  destination: TalentDestinationView
  conversions: number
}

function buildDestinationStats(
  destinations: ReadonlyArray<TalentDestinationView>,
  advocate: TalentAdvocateView,
): ReadonlyArray<DestinationStat> {
  return destinations.map((destination) => {
    const seed = stableHash(`${advocate.id}:${destination.id}`)
    return {
      destination,
      conversions: 1 + (seed % 18),
    }
  })
}

interface EarningsHistoryRow {
  cycle: Cycle
  totalEarned: number
  status: 'pending' | 'approved' | 'paid'
}

function buildEarningsHistory(
  campaign: Campaign,
  userId: string,
): ReadonlyArray<EarningsHistoryRow> {
  const closed = MOCK_CYCLES.filter(
    (c) => c.campaignId === campaign.id && c.status === 'closed',
  )
  return closed
    .map((cycle) => {
      const stats = talentStatsFor(campaign, userId)
      // Spread paid/approved/pending across history so the table demoes all
      // three payout states.
      const seed = stableHash(`${userId}:${cycle.id}`)
      const status: EarningsHistoryRow['status'] =
        seed % 3 === 0 ? 'pending' : seed % 3 === 1 ? 'approved' : 'paid'
      return {
        cycle,
        totalEarned: Math.round(
          stats.finalEarnings * (0.6 + (seed % 8) * 0.05),
        ),
        status,
      }
    })
    .sort(
      (a, b) =>
        new Date(b.cycle.endDate).getTime() -
        new Date(a.cycle.endDate).getTime(),
    )
}

const EARNINGS_STATUS_CLASSES: Record<EarningsHistoryRow['status'], string> = {
  paid: 'border-(--status-paid-border) bg-(--status-paid-bg) text-(--status-paid-text)',
  approved:
    'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)',
  pending:
    'border-(--status-pending-border) bg-(--status-pending-bg) text-(--status-pending-text)',
}

const EARNINGS_STATUS_LABELS: Record<EarningsHistoryRow['status'], string> = {
  paid: 'Paid',
  approved: 'Approved',
  pending: 'Pending',
}

// ─── small subviews ────────────────────────────────────────────────────────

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

function MissingCycleState({ cid }: { cid: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <h2 className="heading-lg m-0">Cycle not found</h2>
      <p className="body-md m-0 text-muted-foreground">
        We couldn&apos;t find{' '}
        <code className="font-mono text-[13px]">{cid}</code>. Head back to your
        dashboard and try again.
      </p>
      <Button asChild variant="outline">
        <Link to={ROUTES.talentDashboard}>
          <ArrowLeft aria-hidden className="size-4" />
          Back to Dashboard
        </Link>
      </Button>
    </div>
  )
}

function CampaignLinkCard({
  trackingLink,
  campaignName,
}: {
  trackingLink: string
  campaignName: string
}) {
  const [howOpen, setHowOpen] = useState(false)
  const [sharePopoverOpen, setSharePopoverOpen] = useState(false)

  const handleCopy = async (text: string, label: string) => {
    if (typeof navigator === 'undefined') {
      toast.info('Copy not available in this environment')
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      toast.info(label, { duration: 2000 })
    } catch {
      toast.info('Copy failed — clipboard permission required')
    }
  }

  const message = `Check out this offer: ${trackingLink}`

  const handleShareClick = async () => {
    // Native share on mobile (when the platform supports it); fall back to
    // the desktop popover.
    if (
      typeof navigator !== 'undefined' &&
      'share' in navigator &&
      typeof navigator.share === 'function'
    ) {
      try {
        await navigator.share({
          title: campaignName,
          text: message,
          url: trackingLink,
        })
        return
      } catch {
        // User cancelled or share rejected — fall through to popover.
      }
    }
    setSharePopoverOpen(true)
  }

  return (
    <section className="rounded-xl border-2 border-primary/30 bg-(--selectable-selected-bg) p-4 shadow-sm">
      <p className="m-0 text-[12px] font-semibold uppercase tracking-wide text-primary">
        Your Campaign Link
      </p>
      <p className="body-md m-0 mt-1 text-muted-foreground">
        Share this link to drive conversions. Every click is tracked and
        attributed to you.
      </p>

      <p
        aria-label="Your campaign tracking link"
        className="m-0 mt-3 break-all rounded-md border border-border bg-card px-3 py-2 font-mono text-[14px] text-foreground sm:text-[15px]"
      >
        {trackingLink}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          size="lg"
          onClick={() => handleCopy(trackingLink, 'Copied!')}
        >
          <Copy aria-hidden className="size-4" />
          Copy link
        </Button>

        {/* PopoverAnchor (not Trigger) so the popover only opens when our
            handler decides to — otherwise Radix would also toggle it on click
            and stack a popover behind the native share sheet on mobile. */}
        <Popover open={sharePopoverOpen} onOpenChange={setSharePopoverOpen}>
          <PopoverAnchor asChild>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={handleShareClick}
            >
              <Share2 aria-hidden className="size-4" />
              Share
            </Button>
          </PopoverAnchor>
          <PopoverContent align="start" className="w-72 space-y-2 p-3">
            <div>
              <p className="m-0 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                Share options
              </p>
              <p className="body-sm m-0 mt-0.5">
                Pick the format you want to send.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                void handleCopy(trackingLink, 'Copied!')
                setSharePopoverOpen(false)
              }}
            >
              <Copy aria-hidden className="size-3.5" />
              Copy link
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                void handleCopy(message, 'Copied message!')
                setSharePopoverOpen(false)
              }}
            >
              <MessageSquareShare aria-hidden className="size-3.5" />
              Copy pre-written message
            </Button>
          </PopoverContent>
        </Popover>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setHowOpen((prev) => !prev)}
          aria-expanded={howOpen}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              'size-3 transition-transform',
              howOpen && 'rotate-90',
            )}
          />
          How sharing works
        </button>
        {howOpen && (
          <ul className="m-0 mt-2 list-disc space-y-1 pl-5 text-[13px] text-muted-foreground">
            <li>Everyone who clicks your link is tracked.</li>
            <li>Conversions are recorded automatically.</li>
            <li>Your earnings are calculated at cycle end.</li>
          </ul>
        )}
      </div>
    </section>
  )
}

function LiveStatsTiles({ stats }: { stats: MyConversionStats }) {
  const ratio = stats.costPerConversion / Math.max(stats.costCap, 1)
  const tone: 'good' | 'warn' | 'over' =
    ratio > 1 ? 'over' : ratio >= 0.85 ? 'warn' : 'good'

  const valueTone =
    tone === 'over'
      ? 'text-(--status-failed-text)'
      : tone === 'warn'
        ? 'text-(--status-pending-text)'
        : 'text-foreground'

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <p className="body-sm m-0 inline-flex items-center gap-1.5 uppercase tracking-wide">
          My Conversions
          <span
            aria-label="Real-time updates active"
            title="Real-time updates active"
          >
            <CircleDot
              aria-hidden
              className="size-3 text-(--status-active-text) motion-safe:animate-pulse"
            />
          </span>
        </p>
        <p className="heading-xl mt-2 mb-0 tabular-nums">
          {stats.totalThisCycle}
        </p>
        <p className="body-sm m-0 mt-0.5 text-[11px]">this cycle</p>
      </article>

      <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <p className="body-sm m-0 uppercase tracking-wide">
          Today&apos;s Conversions
        </p>
        <p className="heading-xl mt-2 mb-0 tabular-nums">{stats.today}</p>
        <p className="body-sm m-0 mt-0.5 text-[11px]">today</p>
      </article>

      <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <p className="body-sm m-0 uppercase tracking-wide">
          Estimated Earnings
        </p>
        <p className="heading-xl mt-2 mb-0 tabular-nums">
          {formatNgn(stats.estimatedEarnings)}
        </p>
        <p className="body-sm m-0 mt-0.5 text-[11px]">
          Estimated — final calculated at cycle end
        </p>
      </article>

      <article
        className={cn(
          'rounded-lg border bg-card p-4 shadow-sm',
          tone === 'over'
            ? 'border-(--status-failed-border) bg-(--status-failed-bg)'
            : tone === 'warn'
              ? 'border-(--status-pending-border) bg-(--status-pending-bg)'
              : 'border-border',
        )}
      >
        <p className="body-sm m-0 uppercase tracking-wide">
          Cost Per Conversion
        </p>
        <p className={cn('heading-xl mt-2 mb-0 tabular-nums', valueTone)}>
          {formatNgn(stats.costPerConversion)}
        </p>
        <p className="body-sm m-0 mt-0.5 text-[11px]">
          of {formatNgn(stats.costCap)} cap
        </p>
      </article>
    </div>
  )
}

function DestinationsSection({
  stats,
}: {
  stats: ReadonlyArray<DestinationStat>
}) {
  if (stats.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-border bg-(--surface-muted) px-4 py-6 text-center">
        <h2 className="heading-md m-0">Destinations</h2>
        <p className="body-sm m-0 mt-1">
          No destinations configured for this cycle yet.
        </p>
      </section>
    )
  }
  return (
    <section className="space-y-3">
      <h2 className="heading-md m-0">Destinations</h2>
      <ul className="m-0 list-none divide-y divide-border rounded-lg border border-border bg-card p-0">
        {stats.map((row) => (
          <li
            key={row.destination.id}
            className="grid items-center gap-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,100px)]"
          >
            <p className="m-0 text-sm font-semibold text-foreground">
              {row.destination.label}
            </p>
            <p className="body-sm m-0 truncate font-mono text-[12px]">
              {row.destination.url}
            </p>
            <p className="m-0 text-right text-[14px] font-semibold tabular-nums text-foreground">
              {row.conversions}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LeadsSection({ leads }: { leads: ReadonlyArray<TalentLeadView> }) {
  return (
    <section className="space-y-3">
      <header className="flex items-center gap-2">
        <h2 className="heading-md m-0">My Leads</h2>
        <span className="inline-flex items-center rounded-full border border-(--status-active-border) bg-(--status-active-bg) px-2 py-0.5 text-[11px] font-medium text-(--status-active-text) tabular-nums">
          {leads.length}
        </span>
      </header>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Submission Date
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Time
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Valid Lead
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                KPB Options Triggered
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Estimated Bonus
              </th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  No leads recorded for this cycle yet.
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const captured = new Date(lead.capturedAt)
                const date = formatDate(captured)
                const time = new Intl.DateTimeFormat('en-NG', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                }).format(captured)
                return (
                  <tr key={lead.id} className="border-b border-border">
                    <td className="px-3 py-2 tabular-nums">{date}</td>
                    <td className="px-3 py-2 tabular-nums">{time}</td>
                    <td className="px-3 py-2">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                          lead.isValid
                            ? 'border-(--status-paid-border) bg-(--status-paid-bg) text-(--status-paid-text)'
                            : 'border-(--status-failed-border) bg-(--status-failed-bg) text-(--status-failed-text)',
                        )}
                      >
                        {lead.isValid ? 'Valid' : 'Not Valid'}
                      </span>
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {lead.kpbOptionsTriggered}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNgn(lead.kpbBonus)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="body-sm m-0 italic">
        Lead validity is determined by the qualification criteria set by your
        campaign manager.
      </p>
    </section>
  )
}

function BudgetExpansionCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="heading-md m-0">Need more budget?</h2>
      <p className="body-sm m-0 mt-1">
        If you&apos;re performing well and want a larger allocation, you can
        request an expansion. Your campaign manager will review.
      </p>
      <div className="mt-3">
        <Button type="button" variant="outline" size="sm" onClick={onOpen}>
          Request Expansion
        </Button>
      </div>
    </section>
  )
}

function MyEarningsSection({
  rows,
}: {
  rows: ReadonlyArray<EarningsHistoryRow>
}) {
  if (rows.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-border bg-(--surface-muted) px-4 py-6 text-center">
        <h2 className="heading-md m-0">My Earnings</h2>
        <p className="body-sm m-0 mt-1">
          Payout records will appear here after the first cycle closes.
        </p>
      </section>
    )
  }
  return (
    <section className="space-y-3">
      <h2 className="heading-md m-0">My Earnings</h2>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Cycle
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Total Earned
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.cycle.id} className="border-b border-border">
                <td className="px-3 py-2">
                  <p className="m-0 text-sm font-medium text-foreground">
                    Cycle {row.cycle.cycleNo}
                  </p>
                  <p className="body-sm m-0 text-[11px] tabular-nums">
                    {formatDate(row.cycle.startDate)} →{' '}
                    {formatDate(row.cycle.endDate)}
                  </p>
                </td>
                <td className="px-3 py-2 text-sm font-semibold tabular-nums text-foreground">
                  {formatNgn(row.totalEarned)}
                </td>
                <td className="px-3 py-2">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                      EARNINGS_STATUS_CLASSES[row.status],
                    )}
                  >
                    {EARNINGS_STATUS_LABELS[row.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// ─── Request Expansion modal ───────────────────────────────────────────────

function RequestExpansionModal({
  open,
  onOpenChange,
  campaignName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaignName: string
}) {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  // Reset fields on close so reopening doesn't carry over the last attempt.
  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setAmount('')
      setNote('')
    }
  }

  const parsed = Number(amount)
  const canSubmit =
    amount.trim() !== '' && Number.isFinite(parsed) && parsed > 0

  const handleSubmit = () => {
    if (!canSubmit) return
    handleOpenChange(false)
    const trimmedNote = note.trim()
    toast.info(`Expansion request sent — ${formatNgn(parsed)}`, {
      description: trimmedNote
        ? `Note attached: "${trimmedNote}"`
        : 'Your campaign manager will review and respond. You can keep working in the meantime.',
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a budget expansion</DialogTitle>
          <DialogDescription>
            Tell your manager how much more budget you&apos;d like on{' '}
            {campaignName} and (optionally) why.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="expansion-amount">
              Requested additional budget
            </Label>
            <div className="relative">
              <span
                aria-hidden
                className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
              >
                ₦
              </span>
              <Input
                id="expansion-amount"
                type="text"
                inputMode="decimal"
                placeholder="50000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7 text-right tabular-nums"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="expansion-note">Note for your manager</Label>
            <textarea
              id="expansion-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              placeholder="Optional — what's driving the request?"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={!canSubmit}>
            Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── route component ───────────────────────────────────────────────────────

function TalentCyclePage() {
  const { cid } = Route.useParams()
  const { user } = useAuth()
  const userId = user?.id ?? 'anonymous'

  const cycle = useMemo(() => MOCK_CYCLES.find((c) => c.id === cid), [cid])
  const campaign = useMemo(
    () =>
      cycle ? MOCK_CAMPAIGNS.find((c) => c.id === cycle.campaignId) : undefined,
    [cycle],
  )

  const advocate = useMemo(
    () => (cycle ? talentAdvocateRowFor(cycle, userId) : null),
    [cycle, userId],
  )

  const destinations = useMemo(
    () => (campaign ? talentDestinationsForCampaign(campaign) : []),
    [campaign],
  )

  const stats = useMemo(
    () => (advocate ? buildMyConversionStats(advocate) : null),
    [advocate],
  )

  const destinationStats = useMemo(
    () => (advocate ? buildDestinationStats(destinations, advocate) : []),
    [destinations, advocate],
  )

  const myLeads = useMemo(
    () => (cycle ? talentLeadsForCycle(cycle.id, userId) : []),
    [cycle, userId],
  )

  const earningsHistory = useMemo(
    () => (campaign ? buildEarningsHistory(campaign, userId) : []),
    [campaign, userId],
  )

  const [expansionOpen, setExpansionOpen] = useState(false)

  if (!cycle || !campaign || !advocate || !stats) {
    return <MissingCycleState cid={cid} />
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <Link
        to={ROUTES.talentDashboard}
        className="inline-flex w-fit items-center gap-1 text-[13px] text-muted-foreground no-underline hover:text-foreground hover:underline"
      >
        <ArrowLeft aria-hidden className="size-3.5" />
        Back to Dashboard
      </Link>

      <header className="space-y-1">
        <h1 className="heading-xl m-0">{campaign.name}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-border bg-(--surface-muted) px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            Cycle {cycle.cycleNo}
          </span>
          <PipelineBadge type={campaign.pipelineType} />
          <StatusBadge status={cycle.status} />
        </div>
      </header>

      <CampaignLinkCard
        trackingLink={advocate.trackingLink}
        campaignName={campaign.name}
      />

      <LiveStatsTiles stats={stats} />

      {campaign.pipelineType === 'traffic' ? (
        <DestinationsSection stats={destinationStats} />
      ) : (
        <LeadsSection leads={myLeads} />
      )}

      <BudgetExpansionCard onOpen={() => setExpansionOpen(true)} />

      <MyEarningsSection rows={earningsHistory} />

      <RequestExpansionModal
        open={expansionOpen}
        onOpenChange={setExpansionOpen}
        campaignName={campaign.name}
      />
    </div>
  )
}

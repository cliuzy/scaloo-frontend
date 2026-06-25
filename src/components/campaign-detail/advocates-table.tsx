import { useMemo, useState } from 'react'
import { Check, Copy, Download, ExternalLink, Sliders, X } from 'lucide-react'
import { toast } from 'sonner'

import type {
  AdvocatePaymentStatus,
  CampaignAdvocate,
} from '#/data/campaign-advocates'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { cn, formatDate, formatNgn } from '#/lib/utils'

interface ColumnDef {
  key: string
  label: string
}

const COLUMNS: ReadonlyArray<ColumnDef> = [
  { key: 'trackingLink', label: 'Tracking Link' },
  { key: 'humanName', label: 'Human' },
  { key: 'cycleLength', label: 'Cycle Length' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'endDate', label: 'End Date' },
  { key: 'totalBudget', label: 'Total Budget' },
  { key: 'totalEarned', label: 'Total Earned' },
  { key: 'aoc', label: 'AOC' },
  { key: 'targetCpa', label: 'Target CPA' },
  { key: 'maxCpa', label: 'Max CPA' },
  { key: 'paymentStatus', label: 'Payment Status' },
]

const PAYMENT_STATUS_STYLES: Record<
  AdvocatePaymentStatus,
  { label: string; className: string }
> = {
  paid: {
    label: 'Paid',
    className:
      'border-(--status-paid-border) bg-(--status-paid-bg) text-(--status-paid-text)',
  },
  approved: {
    label: 'Approved',
    className:
      'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)',
  },
  pending: {
    label: 'Pending',
    className:
      'border-(--status-pending-border) bg-(--status-pending-bg) text-(--status-pending-text)',
  },
  failed: {
    label: 'Failed',
    className:
      'border-(--status-failed-border) bg-(--status-failed-bg) text-(--status-failed-text)',
  },
  forfeited: {
    label: 'Forfeited',
    className:
      'border-(--status-forfeited-border) bg-(--status-forfeited-bg) text-(--status-forfeited-text)',
  },
}

function PaymentStatusBadge({ status }: { status: AdvocatePaymentStatus }) {
  const meta = PAYMENT_STATUS_STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  )
}

function TrackingLinkCell({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  const display = url.replace(/^https?:\/\//, '')
  return (
    <div className="flex items-center gap-1.5">
      <span className="max-w-[180px] truncate font-mono text-[12px] text-foreground">
        {display}
      </span>
      <button
        type="button"
        onClick={() => {
          if (typeof window === 'undefined') return
          window.navigator.clipboard
            .writeText(url)
            .then(() => {
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1200)
            })
            .catch(() => toast.info('Copy not available in this browser'))
        }}
        aria-label="Copy tracking link"
        className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        {copied ? (
          <Check aria-hidden className="size-3.5 text-primary" />
        ) : (
          <Copy aria-hidden className="size-3.5" />
        )}
      </button>
    </div>
  )
}

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function downloadCsv(rows: ReadonlyArray<CampaignAdvocate>) {
  const header = [
    'Tracking Link',
    'Human',
    'Cycle Length (days)',
    'Start Date',
    'End Date',
    'Total Budget (NGN)',
    'Total Earned (NGN)',
    'AOC (NGN)',
    'Target CPA (NGN)',
    'Max CPA (NGN)',
    'Payment Status',
  ]
  const body = rows.map((a) =>
    [
      a.trackingLink,
      a.humanName,
      // Cycle length is derived per-row from dates; mock data uses 28-day cycles.
      Math.max(
        1,
        Math.round(
          (new Date(a.endDate).getTime() - new Date(a.startDate).getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      ),
      a.startDate,
      a.endDate,
      a.totalBudget,
      a.totalEarned,
      a.aoc,
      a.targetCpa,
      a.maxCpa,
      PAYMENT_STATUS_STYLES[a.paymentStatus].label,
    ]
      .map(csvEscape)
      .join(','),
  )
  const csv = [header.join(','), ...body].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'advocates.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function cycleLengthDays(startDate: string, endDate: string): number {
  return Math.max(
    1,
    Math.round(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  )
}

function RowDetailPanel({
  advocate,
  colSpan,
  onClose,
  onRemove,
}: {
  advocate: CampaignAdvocate
  colSpan: number
  onClose: () => void
  onRemove?: (advocate: CampaignAdvocate) => void
}) {
  return (
    <tr className="bg-(--surface-muted)">
      <td colSpan={colSpan} className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-semibold text-foreground">
              {advocate.humanName}
            </p>
            <p className="body-sm m-0">
              Tracking link: {advocate.trackingLink}
              {advocate.destinationLabel
                ? ` · Destination: ${advocate.destinationLabel}`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild type="button" variant="outline" size="sm">
              <a
                href={`/humans/${advocate.humanId}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink aria-hidden className="size-3.5" />
                Open Profile
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (onRemove) {
                  onRemove(advocate)
                  return
                }
                toast.info('Remove from Campaign modal — coming soon')
              }}
            >
              Remove from Campaign
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() =>
                toast.info('Close cycle for advocate confirm — coming soon')
              }
            >
              Close cycle for this advocate
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close row detail"
              className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </td>
    </tr>
  )
}

export interface AdvocatesTableProps {
  advocates: ReadonlyArray<CampaignAdvocate>
  pipelineType: 'traffic' | 'lead'
  // Wired by the route — opens the Remove from Campaign modal for the row.
  // If omitted, the button falls back to a toast stub so this component stays
  // drop-in.
  onRemoveAdvocate?: (advocate: CampaignAdvocate) => void
}

export default function AdvocatesTable({
  advocates,
  pipelineType,
  onRemoveAdvocate,
}: AdvocatesTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hidden, setHidden] = useState<ReadonlyArray<string>>([])
  const visibleColumns = useMemo(
    () => COLUMNS.filter((c) => !hidden.includes(c.key)),
    [hidden],
  )

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Sliders aria-hidden className="size-3.5" />
              Filter columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {COLUMNS.map((col) => {
              const isVisible = !hidden.includes(col.key)
              return (
                <DropdownMenuCheckboxItem
                  key={col.key}
                  checked={isVisible}
                  onCheckedChange={(checked) =>
                    setHidden((prev) =>
                      checked
                        ? prev.filter((k) => k !== col.key)
                        : [...prev, col.key],
                    )
                  }
                  onSelect={(event) => event.preventDefault()}
                >
                  {col.label}
                </DropdownMenuCheckboxItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toast.info('Add Advocate modal — coming soon')}
          >
            Add Advocate
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => downloadCsv(advocates)}
          >
            <Download aria-hidden className="size-3.5" />
            Download CSV
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted text-[12px] uppercase tracking-wide text-muted-foreground">
            <tr>
              {visibleColumns.map((col) => (
                <th
                  key={col.key}
                  className="border-b border-border px-4 py-2 font-semibold"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {advocates.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  {pipelineType === 'traffic'
                    ? 'No advocates assigned to this cycle yet.'
                    : 'No advocates assigned. Leads can still arrive once advocates are added.'}
                </td>
              </tr>
            ) : (
              advocates.map((advocate) => {
                const isExpanded = expandedId === advocate.id
                return (
                  <FragmentRow
                    key={advocate.id}
                    advocate={advocate}
                    visibleColumns={visibleColumns}
                    expanded={isExpanded}
                    onToggle={() =>
                      setExpandedId(isExpanded ? null : advocate.id)
                    }
                    onCloseDetail={() => setExpandedId(null)}
                    onRemove={onRemoveAdvocate}
                  />
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function FragmentRow({
  advocate,
  visibleColumns,
  expanded,
  onToggle,
  onCloseDetail,
  onRemove,
}: {
  advocate: CampaignAdvocate
  visibleColumns: ReadonlyArray<ColumnDef>
  expanded: boolean
  onToggle: () => void
  onCloseDetail: () => void
  onRemove?: (advocate: CampaignAdvocate) => void
}) {
  const renderCell = (key: string) => {
    switch (key) {
      case 'trackingLink':
        return <TrackingLinkCell url={advocate.trackingLink} />
      case 'humanName':
        // /humans/{id} doesn't have a typed TanStack route yet; using a plain
        // anchor preserves the spec URL shape and will hand off to client
        // routing once the route lands.
        return (
          <a
            href={`/humans/${advocate.humanId}`}
            className="font-medium text-foreground no-underline hover:text-primary"
            onClick={(event) => event.stopPropagation()}
          >
            {advocate.humanName}
          </a>
        )
      case 'cycleLength':
        return (
          <span className="tabular-nums">
            {cycleLengthDays(advocate.startDate, advocate.endDate)}d
          </span>
        )
      case 'startDate':
        return formatDate(advocate.startDate)
      case 'endDate':
        return formatDate(advocate.endDate)
      case 'totalBudget':
        return (
          <span className="tabular-nums">
            {formatNgn(advocate.totalBudget)}
          </span>
        )
      case 'totalEarned':
        return (
          <span className="tabular-nums">
            {formatNgn(advocate.totalEarned)}
          </span>
        )
      case 'aoc':
        return <span className="tabular-nums">{formatNgn(advocate.aoc)}</span>
      case 'targetCpa':
        return (
          <span className="tabular-nums">{formatNgn(advocate.targetCpa)}</span>
        )
      case 'maxCpa':
        return (
          <span className="tabular-nums">{formatNgn(advocate.maxCpa)}</span>
        )
      case 'paymentStatus':
        return <PaymentStatusBadge status={advocate.paymentStatus} />
      default:
        return null
    }
  }

  return (
    <>
      <tr
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={(event) => {
          if (
            (event.target as HTMLElement).closest('a,button,[role="menuitem"]')
          ) {
            return
          }
          onToggle()
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onToggle()
          }
        }}
        className={cn(
          'cursor-pointer border-b border-border transition-colors hover:bg-muted/40',
          expanded && 'bg-(--surface-muted)',
        )}
      >
        {visibleColumns.map((col) => (
          <td key={col.key} className="px-4 py-3">
            {renderCell(col.key)}
          </td>
        ))}
      </tr>
      {expanded && (
        <RowDetailPanel
          advocate={advocate}
          colSpan={visibleColumns.length}
          onClose={onCloseDetail}
          onRemove={onRemove}
        />
      )}
    </>
  )
}

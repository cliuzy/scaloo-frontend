import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

import type { CampaignLead } from '#/data/campaign-leads'
import type { CampaignAdvocate } from '#/data/campaign-advocates'
import { Button } from '#/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { cn, formatNgn } from '#/lib/utils'
import DateRangeFilter from '#/components/campaign-detail/date-range-filter'
import type { DateRangePreset } from '#/components/campaign-detail/date-range-filter'

type ValidFilter = 'all' | 'valid' | 'invalid'
const PAGE_SIZE = 10

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function downloadLeadsCsv(rows: ReadonlyArray<CampaignLead>) {
  const header = [
    'Lead',
    'Advocate',
    'Captured At',
    'Valid',
    'KPB Bonus (NGN)',
    'Destination',
  ]
  const body = rows.map((l) =>
    [
      l.identifier,
      l.advocateName,
      l.capturedAt,
      l.isValid ? 'Valid' : 'Not Valid',
      l.kpbBonus,
      l.destinationLabel ?? '',
    ]
      .map(csvEscape)
      .join(','),
  )
  const csv = [header.join(','), ...body].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'leads.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export interface LeadsSectionProps {
  leads: ReadonlyArray<CampaignLead>
  advocates: ReadonlyArray<CampaignAdvocate>
}

export default function LeadsSection({ leads, advocates }: LeadsSectionProps) {
  const [validFilter, setValidFilter] = useState<ValidFilter>('all')
  const [advocateFilter, setAdvocateFilter] = useState<string>('all')
  // Date filtering is a UI-only stub for now — real date filtering ships with
  // the API.
  const [dateRange, setDateRange] = useState<DateRangePreset>('all')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (validFilter === 'valid' && !l.isValid) return false
      if (validFilter === 'invalid' && l.isValid) return false
      if (advocateFilter !== 'all' && l.advocateId !== advocateFilter)
        return false
      return true
    })
  }, [leads, validFilter, advocateFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 className="heading-md m-0">Leads</h2>
        <span className="inline-flex items-center rounded-full border border-(--status-active-border) bg-(--status-active-bg) px-2 py-0.5 text-[11px] font-medium text-(--status-active-text) tabular-nums">
          {leads.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Lead validity filter"
          className="inline-flex rounded-md border border-border bg-card p-0.5"
        >
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'valid', label: 'Valid' },
              { value: 'invalid', label: 'Not Valid' },
            ] as const
          ).map((tab) => {
            const isActive = validFilter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setValidFilter(tab.value)
                  setPage(0)
                }}
                className={cn(
                  'rounded-sm px-2.5 py-1 text-[12px] font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <Select
          value={advocateFilter}
          onValueChange={(value) => {
            setAdvocateFilter(value)
            setPage(0)
          }}
        >
          <SelectTrigger className="h-8 w-48">
            <SelectValue placeholder="Advocate" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All advocates</SelectItem>
            {advocates.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.humanName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DateRangeFilter value={dateRange} onChange={setDateRange} />

        <div className="ml-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => downloadLeadsCsv(filtered)}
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
              <th className="border-b border-border px-4 py-2 font-semibold">
                Lead
              </th>
              <th className="border-b border-border px-4 py-2 font-semibold">
                Advocate
              </th>
              <th className="border-b border-border px-4 py-2 font-semibold">
                Date/Time
              </th>
              <th className="border-b border-border px-4 py-2 font-semibold">
                Valid Lead
              </th>
              <th className="border-b border-border px-4 py-2 font-semibold">
                KPB Bonuses
              </th>
              <th className="border-b border-border px-4 py-2 font-semibold">
                Destination
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  No leads match the current filters.
                </td>
              </tr>
            ) : (
              pageRows.map((lead) => (
                <tr key={lead.id} className="border-b border-border">
                  <td className="px-4 py-3 font-mono text-[12px]">
                    {lead.identifier}
                  </td>
                  <td className="px-4 py-3">{lead.advocateName}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatDateTime(lead.capturedAt)}
                  </td>
                  <td className="px-4 py-3">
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
                  <td className="px-4 py-3 tabular-nums">
                    {formatNgn(lead.kpbBonus)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {lead.destinationLabel ?? '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-[12px] text-muted-foreground">
        <span>
          Page <span className="tabular-nums">{page + 1}</span> of{' '}
          <span className="tabular-nums">{totalPages}</span> · {filtered.length}{' '}
          lead{filtered.length === 1 ? '' : 's'}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  )
}

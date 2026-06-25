import type { ColumnDef } from '@tanstack/react-table'

import type { Campaign, PipelineType } from '#/data/campaigns'
import StatusBadge from '#/components/shared/status-badge'
import { cn, formatDate, formatNgn } from '#/lib/utils'

// Campaigns relabel "active" as "Ongoing" on the dashboard per the spec,
// without changing the underlying STATUS_LABELS contract used elsewhere.
const CAMPAIGN_STATUS_OVERRIDES: Partial<Record<Campaign['status'], string>> = {
  active: 'Ongoing',
}

function PipelineBadge({ type }: { type: PipelineType }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize',
        type === 'traffic'
          ? 'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)'
          : 'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text)',
      )}
    >
      {type}
    </span>
  )
}

export interface CampaignRowActions {
  onEdit: (campaign: Campaign) => void
  onClose: (campaign: Campaign) => void
  onDelete: (campaign: Campaign) => void
}

export function makeCampaignColumns(): Array<ColumnDef<Campaign>> {
  return [
    {
      accessorKey: 'id',
      header: 'Campaign ID',
      cell: ({ row }) => (
        <span className="font-mono text-[13px]">{row.original.id}</span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Campaign',
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      accessorKey: 'brand',
      header: 'Brand',
    },
    {
      accessorKey: 'pipelineType',
      header: 'Pipeline',
      cell: ({ row }) => <PipelineBadge type={row.original.pipelineType} />,
    },
    {
      accessorKey: 'cycleCount',
      header: 'Cycles',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.cycleCount}</span>
      ),
    },
    {
      accessorKey: 'startDate',
      header: 'Start',
      cell: ({ row }) => formatDate(row.original.startDate),
    },
    {
      accessorKey: 'endDate',
      header: 'End',
      cell: ({ row }) => formatDate(row.original.endDate),
    },
    {
      accessorKey: 'humans',
      header: 'Humans',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.humans}</span>
      ),
    },
    {
      accessorKey: 'totalBudget',
      header: 'Total budget',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.totalBudget)}
        </span>
      ),
    },
    {
      accessorKey: 'totalSpend',
      header: 'Total spend',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.totalSpend)}
        </span>
      ),
    },
    {
      accessorKey: 'ctr',
      header: 'CTR',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.ctr.toFixed(1)}%</span>
      ),
    },
    {
      accessorKey: 'targetCpa',
      header: 'Target CPA/CPL',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.targetCpa)}
        </span>
      ),
    },
    {
      accessorKey: 'maxCpa',
      header: 'Max CPA/CPL',
      cell: ({ row }) => (
        <span className="tabular-nums">{formatNgn(row.original.maxCpa)}</span>
      ),
    },
    {
      accessorKey: 'avgPerformance',
      header: 'Avg performance',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.avgPerformance.toFixed(0)}%
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status}
          label={CAMPAIGN_STATUS_OVERRIDES[row.original.status]}
        />
      ),
    },
  ]
}

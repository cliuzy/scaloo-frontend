import type { ColumnDef } from '@tanstack/react-table'

import type { Cycle } from '#/data/cycles'
import StatusBadge from '#/components/shared/status-badge'
import { formatDate, formatNgn } from '#/lib/utils'

// Cycles mirror the campaign labelling on the dashboard.
const CYCLE_STATUS_OVERRIDES: Partial<Record<Cycle['status'], string>> = {
  active: 'Ongoing',
}

export interface CycleRowActions {
  onEdit: (cycle: Cycle) => void
  onClose: (cycle: Cycle) => void
  onDelete: (cycle: Cycle) => void
}

export function makeCycleColumns(): Array<ColumnDef<Cycle>> {
  return [
    {
      accessorKey: 'id',
      header: 'Cycle ID',
      cell: ({ row }) => (
        <span className="font-mono text-[13px]">{row.original.id}</span>
      ),
    },
    {
      accessorKey: 'campaignName',
      header: 'Campaign',
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {row.original.campaignName}
        </span>
      ),
    },
    {
      accessorKey: 'brand',
      header: 'Brand',
    },
    {
      accessorKey: 'cycleNo',
      header: 'Cycle no.',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.cycleNo}</span>
      ),
    },
    {
      accessorKey: 'cycleLength',
      header: 'Length',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.cycleLength}d</span>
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
      accessorKey: 'targetCpa',
      header: 'Target CPA',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.targetCpa)}
        </span>
      ),
    },
    {
      accessorKey: 'maxCpa',
      header: 'Max CPA',
      cell: ({ row }) => (
        <span className="tabular-nums">{formatNgn(row.original.maxCpa)}</span>
      ),
    },
    {
      accessorKey: 'avgCpa',
      header: 'Avg CPA',
      cell: ({ row }) => (
        <span className="tabular-nums">{formatNgn(row.original.avgCpa)}</span>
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
          label={CYCLE_STATUS_OVERRIDES[row.original.status]}
        />
      ),
    },
  ]
}

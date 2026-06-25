import { useNavigate } from '@tanstack/react-router'
import { ExternalLink, Trash2, X } from 'lucide-react'

import type { Cycle } from '#/data/cycles'
import { formatDate, formatNgn } from '#/lib/utils'
import StatusBadge from '#/components/shared/status-badge'
import DetailSheet from '#/components/tables/detail-sheet'
import type { DetailField } from '#/components/tables/detail-sheet'
import type { CycleRowActions } from '#/components/tables/cycles/columns'

// Cycles mirror the campaign labelling on the dashboard.
const CYCLE_STATUS_OVERRIDES: Partial<Record<Cycle['status'], string>> = {
  active: 'Ongoing',
}

export interface CycleDetailSheetProps {
  cycle: Cycle | null
  open: boolean
  onOpenChange: (open: boolean) => void
  actions: CycleRowActions
}

export default function CycleDetailSheet({
  cycle,
  open,
  onOpenChange,
  actions,
}: CycleDetailSheetProps) {
  const navigate = useNavigate()

  if (!cycle) return null

  const fields: ReadonlyArray<DetailField> = [
    { label: 'Cycle ID', value: cycle.id },
    { label: 'Campaign', value: cycle.campaignName },
    { label: 'Brand', value: cycle.brand },
    { label: 'Cycle no.', value: cycle.cycleNo },
    { label: 'Length', value: `${cycle.cycleLength}d` },
    { label: 'Start', value: formatDate(cycle.startDate) },
    { label: 'End', value: formatDate(cycle.endDate) },
    { label: 'Humans', value: cycle.humans },
    { label: 'Total budget', value: formatNgn(cycle.totalBudget) },
    { label: 'Total spend', value: formatNgn(cycle.totalSpend) },
    { label: 'Target CPA', value: formatNgn(cycle.targetCpa) },
    { label: 'Max CPA', value: formatNgn(cycle.maxCpa) },
    { label: 'Avg CPA', value: formatNgn(cycle.avgCpa) },
    { label: 'CTR', value: `${cycle.ctr.toFixed(1)}%` },
    { label: 'Avg performance', value: `${cycle.avgPerformance.toFixed(0)}%` },
  ]

  const close = () => onOpenChange(false)

  return (
    <DetailSheet
      open={open}
      onOpenChange={onOpenChange}
      title={`${cycle.campaignName} — Cycle ${cycle.cycleNo}`}
      description={`${cycle.brand} · ${cycle.id}`}
      headerAccessory={
        <StatusBadge
          status={cycle.status}
          label={CYCLE_STATUS_OVERRIDES[cycle.status]}
        />
      }
      fields={fields}
      primaryAction={{
        label: 'Edit cycle',
        onSelect: () => {
          close()
          actions.onEdit(cycle)
        },
      }}
      menuActions={[
        {
          label: 'View campaign',
          icon: ExternalLink,
          onSelect: () => {
            close()
            void navigate({
              to: '/campaigns/$campaignId',
              params: { campaignId: cycle.campaignId },
            })
          },
        },
        {
          label: 'Close cycle',
          icon: X,
          onSelect: () => {
            close()
            actions.onClose(cycle)
          },
        },
        {
          label: 'Delete cycle',
          icon: Trash2,
          destructive: true,
          onSelect: () => {
            close()
            actions.onDelete(cycle)
          },
        },
      ]}
    />
  )
}

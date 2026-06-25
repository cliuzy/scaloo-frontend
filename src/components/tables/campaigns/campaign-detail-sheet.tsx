import { useNavigate } from '@tanstack/react-router'
import { ExternalLink, Trash2, X } from 'lucide-react'

import type { Campaign } from '#/data/campaigns'
import { formatDate, formatNgn } from '#/lib/utils'
import StatusBadge from '#/components/shared/status-badge'
import DetailSheet from '#/components/tables/detail-sheet'
import type { DetailField } from '#/components/tables/detail-sheet'
import type { CampaignRowActions } from '#/components/tables/campaigns/columns'

// Campaigns relabel "active" as "Ongoing" on the dashboard, matching the
// table cell.
const CAMPAIGN_STATUS_OVERRIDES: Partial<Record<Campaign['status'], string>> = {
  active: 'Ongoing',
}

export interface CampaignDetailSheetProps {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  actions: CampaignRowActions
}

export default function CampaignDetailSheet({
  campaign,
  open,
  onOpenChange,
  actions,
}: CampaignDetailSheetProps) {
  const navigate = useNavigate()

  // Render nothing until a row is picked. Keeps the field builders below from
  // having to guard every access.
  if (!campaign) return null

  const fields: ReadonlyArray<DetailField> = [
    { label: 'Campaign ID', value: campaign.id },
    { label: 'Brand', value: campaign.brand },
    {
      label: 'Pipeline',
      value: <span className="capitalize">{campaign.pipelineType}</span>,
    },
    { label: 'Cycles', value: campaign.cycleCount },
    { label: 'Start', value: formatDate(campaign.startDate) },
    { label: 'End', value: formatDate(campaign.endDate) },
    { label: 'Humans', value: campaign.humans },
    { label: 'Total budget', value: formatNgn(campaign.totalBudget) },
    { label: 'Total spend', value: formatNgn(campaign.totalSpend) },
    { label: 'CTR', value: `${campaign.ctr.toFixed(1)}%` },
    { label: 'Target CPA/CPL', value: formatNgn(campaign.targetCpa) },
    { label: 'Max CPA/CPL', value: formatNgn(campaign.maxCpa) },
    {
      label: 'Avg performance',
      value: `${campaign.avgPerformance.toFixed(0)}%`,
    },
  ]

  const close = () => onOpenChange(false)

  return (
    <DetailSheet
      open={open}
      onOpenChange={onOpenChange}
      title={campaign.name}
      description={`${campaign.brand} · ${campaign.id}`}
      headerAccessory={
        <StatusBadge
          status={campaign.status}
          label={CAMPAIGN_STATUS_OVERRIDES[campaign.status]}
        />
      }
      fields={fields}
      primaryAction={{
        label: 'Edit campaign',
        onSelect: () => {
          close()
          actions.onEdit(campaign)
        },
      }}
      menuActions={[
        {
          label: 'View full campaign',
          icon: ExternalLink,
          onSelect: () => {
            close()
            void navigate({
              to: '/campaigns/$campaignId',
              params: { campaignId: campaign.id },
            })
          },
        },
        {
          label: 'Close campaign',
          icon: X,
          onSelect: () => {
            close()
            actions.onClose(campaign)
          },
        },
        {
          label: 'Delete campaign',
          icon: Trash2,
          destructive: true,
          onSelect: () => {
            close()
            actions.onDelete(campaign)
          },
        },
      ]}
    />
  )
}

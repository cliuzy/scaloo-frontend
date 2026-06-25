import { useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  Check,
  ChevronDown,
  FileText,
  MoreHorizontal,
  Pencil,
  Settings,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import type { Campaign } from '#/data/campaigns'
import { MOCK_BRANDS } from '#/data/brands'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import StatusBadge from '#/components/shared/status-badge'

const PIPELINE_LABELS = {
  traffic: 'Traffic',
  lead: 'Lead',
} as const

const CAMPAIGN_STATUS_OVERRIDES: Partial<Record<Campaign['status'], string>> = {
  active: 'Active',
}

function PipelineBadge({ type }: { type: Campaign['pipelineType'] }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
        type === 'traffic'
          ? 'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)'
          : 'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text)',
      )}
    >
      {PIPELINE_LABELS[type]}
    </span>
  )
}

function CampaignSwitcher({
  current,
  options,
}: {
  current: Campaign
  options: ReadonlyArray<Campaign>
}) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Switch campaign"
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronDown aria-hidden className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        <div className="border-b border-border px-3 py-2 text-[12px] font-medium text-muted-foreground">
          Switch campaign
        </div>
        <div className="max-h-72 overflow-y-auto p-1">
          {options.length === 0 ? (
            <p className="body-sm m-0 px-3 py-4 text-center">
              No other campaigns accessible.
            </p>
          ) : (
            options.map((campaign) => {
              const isCurrent = campaign.id === current.id
              return (
                <button
                  key={campaign.id}
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    if (!isCurrent) {
                      navigate({
                        to: '/campaigns/$campaignId',
                        params: { campaignId: campaign.id },
                      })
                    }
                  }}
                  className="flex w-full items-start gap-2 rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-medium">
                      {campaign.name}
                    </p>
                    <p className="body-sm m-0 font-mono text-[11px]">
                      {campaign.id} · {campaign.brand}
                    </p>
                  </div>
                  {isCurrent && (
                    <Check aria-hidden className="mt-0.5 size-4 text-primary" />
                  )}
                </button>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export interface CampaignHeaderProps {
  campaign: Campaign
  switcherCampaigns: ReadonlyArray<Campaign>
  // Wired by the route — opens the Campaign Settings drawer. Falls back to a
  // toast stub if omitted, so this component stays drop-in.
  onOpenSettings?: () => void
}

export default function CampaignHeader({
  campaign,
  switcherCampaigns,
  onOpenSettings,
}: CampaignHeaderProps) {
  // Resolve brand id from the brand display name so the muted link below the
  // name can route to /brands/{id} when the brand is registered.
  const brand = useMemo(
    () => MOCK_BRANDS.find((b) => b.name === campaign.brand),
    [campaign.brand],
  )

  return (
    <header className="flex flex-col gap-3 border-b border-border pb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="heading-lg m-0 truncate text-foreground">
              {campaign.name}
            </h1>
            <CampaignSwitcher current={campaign} options={switcherCampaigns} />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center rounded-md border border-border bg-(--surface-muted) px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
              aria-label="Campaign ID"
            >
              {campaign.id}
            </span>
            {brand ? (
              <Link
                to="/brands/$brandId"
                params={{ brandId: brand.id }}
                className="text-[13px] text-muted-foreground no-underline hover:text-foreground hover:underline"
              >
                {campaign.brand}
              </Link>
            ) : (
              <span className="text-[13px] text-muted-foreground">
                {campaign.brand}
              </span>
            )}
            <PipelineBadge type={campaign.pipelineType} />
            <StatusBadge
              status={campaign.status}
              label={CAMPAIGN_STATUS_OVERRIDES[campaign.status]}
            />
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Campaign actions"
            >
              <MoreHorizontal aria-hidden className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onSelect={() => toast.info('Edit Campaign Details — coming soon')}
            >
              <Pencil aria-hidden className="size-4" />
              Edit Campaign Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                if (onOpenSettings) {
                  onOpenSettings()
                  return
                }
                toast.info('Campaign Settings — coming soon')
              }}
            >
              <Settings aria-hidden className="size-4" />
              Campaign Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => toast.info('Reports — coming soon')}
            >
              <FileText aria-hidden className="size-4" />
              Reports
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() =>
                toast.info('Close Campaign confirm modal — coming soon')
              }
            >
              <XCircle aria-hidden className="size-4" />
              Close Campaign
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

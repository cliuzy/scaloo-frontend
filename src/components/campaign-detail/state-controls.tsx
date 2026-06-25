import { Pause, Play, Square, Wallet } from 'lucide-react'
import { toast } from 'sonner'

import type { Campaign } from '#/data/campaigns'
import type { Cycle } from '#/data/cycles'
import { Button } from '#/components/ui/button'

// "Ended" isn't a Campaign.status — it's the moment the active cycle is closed
// but the parent campaign isn't yet, so payouts still need finalising. We
// derive that from the cycle state.
export type CampaignControlState =
  | 'draft'
  | 'active'
  | 'paused'
  | 'ended'
  | 'closed'

export function deriveControlState(
  campaign: Campaign,
  activeCycle: Cycle | null,
): CampaignControlState {
  if (campaign.status === 'closed') return 'closed'
  if (campaign.status === 'draft') return 'draft'
  if (campaign.status === 'paused') return 'paused'
  if (activeCycle && activeCycle.status === 'closed') return 'ended'
  return 'active'
}

export interface StateControlsProps {
  state: CampaignControlState
  // Wired up by the route — opens the Start Campaign modal. If omitted, the
  // button falls back to a toast stub so this component stays drop-in.
  onStartCampaign?: () => void
  // Same pattern for End Cycle (shared by the Active and Paused states).
  onEndCycle?: () => void
  // Finalise Payouts surfaces only when the active cycle is ended.
  onFinalisePayouts?: () => void
}

export default function StateControls({
  state,
  onStartCampaign,
  onEndCycle,
  onFinalisePayouts,
}: StateControlsProps) {
  const handleEndCycle = () => {
    if (onEndCycle) {
      onEndCycle()
      return
    }
    toast.info('End Cycle confirm modal — coming soon')
  }
  if (state === 'closed') {
    return (
      <span className="inline-flex items-center gap-2 rounded-md border border-(--status-closed-border) bg-(--status-closed-bg) px-3 py-1.5 text-[12px] font-medium text-(--status-closed-text)">
        Read-only — campaign closed
      </span>
    )
  }

  if (state === 'draft') {
    return (
      <div className="flex items-center gap-2">
        <Button
          type="button"
          onClick={() => {
            if (onStartCampaign) {
              onStartCampaign()
              return
            }
            toast.info('Start Campaign confirm modal — coming soon')
          }}
        >
          <Play aria-hidden className="size-4" />
          Start Campaign
        </Button>
      </div>
    )
  }

  if (state === 'active') {
    return (
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => toast.info('Pause campaign — coming soon')}
        >
          <Pause aria-hidden className="size-4" />
          Pause
        </Button>
        <Button type="button" variant="destructive" onClick={handleEndCycle}>
          <Square aria-hidden className="size-4" />
          End Cycle
        </Button>
      </div>
    )
  }

  if (state === 'paused') {
    return (
      <div className="flex items-center gap-2">
        <Button
          type="button"
          onClick={() => toast.info('Resume campaign — coming soon')}
        >
          <Play aria-hidden className="size-4" />
          Resume
        </Button>
        <Button type="button" variant="destructive" onClick={handleEndCycle}>
          <Square aria-hidden className="size-4" />
          End Cycle
        </Button>
      </div>
    )
  }

  // ended
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        onClick={() => {
          if (onFinalisePayouts) {
            onFinalisePayouts()
            return
          }
          toast.info('Finalise Payouts modal — coming soon')
        }}
      >
        <Wallet aria-hidden className="size-4" />
        Finalise Payouts
      </Button>
    </div>
  )
}

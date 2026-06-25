import { useEffect, useState } from 'react'
import { AlertTriangle, Coins, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import type { CampaignAdvocate } from '#/data/campaign-advocates'
import { cn, formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

type RemoveMode = 'payout' | 'forfeit'

export interface RemoveAdvocateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  advocate: CampaignAdvocate | null
}

interface OptionCardProps {
  mode: RemoveMode
  selected: boolean
  onSelect: () => void
}

function OptionCard({ mode, selected, onSelect }: OptionCardProps) {
  const Icon = mode === 'payout' ? Coins : XCircle
  const heading = mode === 'payout' ? 'Payout' : 'Forfeit'
  const body =
    mode === 'payout'
      ? 'Calculate and queue earnings to date for payment. A report request will be sent immediately.'
      : 'Remove with no payment. All earnings accumulated to date are permanently lost.'

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full flex-col items-start gap-2 rounded-lg border-2 p-3 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        selected
          ? mode === 'payout'
            ? 'border-(--status-active-text) bg-(--status-active-bg)'
            : 'border-(--status-failed-text) bg-(--status-failed-bg)'
          : 'border-border bg-card hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
      )}
    >
      <div className="flex items-center gap-2">
        <Icon
          aria-hidden
          className={cn(
            'size-4',
            selected
              ? mode === 'payout'
                ? 'text-(--status-active-text)'
                : 'text-(--status-failed-text)'
              : 'text-muted-foreground',
          )}
        />
        <span className="text-sm font-semibold text-foreground">{heading}</span>
      </div>
      <p className="m-0 text-[13px] text-muted-foreground">{body}</p>
      {mode === 'forfeit' && (
        <p className="m-0 inline-flex items-center gap-1 text-[12px] font-medium text-(--status-failed-text)">
          <AlertTriangle aria-hidden className="size-3.5" />
          Forfeiture is irreversible.
        </p>
      )}
    </button>
  )
}

export default function RemoveAdvocateModal({
  open,
  onOpenChange,
  advocate,
}: RemoveAdvocateModalProps) {
  const [mode, setMode] = useState<RemoveMode | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  // Reset state every time the modal closes or the advocate switches so the
  // form never carries a stale choice into the next session.
  useEffect(() => {
    if (!open) {
      setMode(null)
      setConfirmed(false)
    }
  }, [open])

  useEffect(() => {
    setMode(null)
    setConfirmed(false)
  }, [advocate?.id])

  const name = advocate?.humanName ?? 'this advocate'
  const earnings = advocate?.totalEarned ?? 0
  const canRemove = mode !== null && confirmed
  const checkboxLabel = mode
    ? `I confirm I want to ${mode} ${name}'s earnings for this campaign.`
    : `I confirm I want to remove ${name}'s earnings for this campaign.`

  const handleRemove = () => {
    if (!canRemove || !advocate) return
    onOpenChange(false)
    if (mode === 'payout') {
      toast.info(`${name} removed — payout queued`, {
        description: `${formatNgn(earnings)} queued for the next payment run.`,
      })
    } else {
      toast.info(`${name} removed — earnings forfeited`, {
        description: `${formatNgn(earnings)} written off. This is irreversible.`,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Remove {name} from this campaign?</DialogTitle>
        </DialogHeader>

        <div
          role="radiogroup"
          aria-label="Removal option"
          className="grid gap-2 sm:grid-cols-2"
        >
          <OptionCard
            mode="payout"
            selected={mode === 'payout'}
            onSelect={() => setMode('payout')}
          />
          <OptionCard
            mode="forfeit"
            selected={mode === 'forfeit'}
            onSelect={() => setMode('forfeit')}
          />
        </div>

        <label
          htmlFor="remove-advocate-confirm"
          className={cn(
            'flex cursor-pointer items-start gap-2 rounded-md border px-3 py-2 transition-colors',
            confirmed
              ? 'border-primary bg-(--selectable-selected-bg)'
              : 'border-border bg-card',
            !mode && 'cursor-not-allowed opacity-60',
          )}
        >
          <Checkbox
            id="remove-advocate-confirm"
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
            disabled={!mode}
            className="mt-0.5"
          />
          <span className="text-sm text-foreground">{checkboxLabel}</span>
        </label>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleRemove}
            disabled={!canRemove}
          >
            Remove Advocate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

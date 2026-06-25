import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import type { Campaign } from '#/data/campaigns'
import type { CampaignAdvocate } from '#/data/campaign-advocates'
import type { Cycle } from '#/data/cycles'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { cn, formatNgn } from '#/lib/utils'

export interface StartCampaignModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaign: Campaign
  cycle1: Cycle | null
  cycle1Advocates: ReadonlyArray<CampaignAdvocate>
}

type CheckTone = 'pass' | 'fail' | 'warn'

function ChecklistRow({
  tone,
  label,
  detail,
}: {
  tone: CheckTone
  label: string
  detail?: React.ReactNode
}) {
  const Icon =
    tone === 'pass' ? CheckCircle2 : tone === 'warn' ? AlertTriangle : XCircle
  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-md border px-3 py-2',
        tone === 'pass' &&
          'border-(--status-active-border) bg-(--status-active-bg)',
        tone === 'warn' &&
          'border-(--status-pending-border) bg-(--status-pending-bg)',
        tone === 'fail' &&
          'border-(--status-failed-border) bg-(--status-failed-bg)',
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          'mt-0.5 size-4 shrink-0',
          tone === 'pass' && 'text-(--status-active-text)',
          tone === 'warn' && 'text-(--status-pending-text)',
          tone === 'fail' && 'text-(--status-failed-text)',
        )}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'm-0 text-sm font-medium',
            tone === 'pass' && 'text-(--status-active-text)',
            tone === 'warn' && 'text-(--status-pending-text)',
            tone === 'fail' && 'text-(--status-failed-text)',
          )}
        >
          {label}
        </p>
        {detail && <div className="body-sm m-0 mt-0.5">{detail}</div>}
      </div>
    </li>
  )
}

export default function StartCampaignModal({
  open,
  onOpenChange,
  campaign,
  cycle1,
  cycle1Advocates,
}: StartCampaignModalProps) {
  const advocateCount = cycle1Advocates.length
  const hasAdvocate = advocateCount > 0
  const unconfirmed = cycle1Advocates.filter((a) => !a.bankDetailsConfirmed)
  const allOnboarded = hasAdvocate && unconfirmed.length === 0
  const cycle1Budget = cycle1?.totalBudget ?? 0
  const cycle1BudgetConfirmed = cycle1Budget > 0

  const handleStart = () => {
    if (!hasAdvocate) return
    onOpenChange(false)
    toast.info(`${campaign.name} — start signal sent`, {
      description:
        'Budget allocation will run shortly and tracking links will be issued to advocates.',
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Start this campaign?</DialogTitle>
          <DialogDescription>
            Starting the campaign will run the budget allocation algorithm and
            distribute budgets to eligible advocates. Each allocated advocate
            will immediately receive their unique tracking link.
          </DialogDescription>
        </DialogHeader>

        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          <ChecklistRow
            tone={hasAdvocate ? 'pass' : 'fail'}
            label={
              hasAdvocate
                ? `At least one advocate assigned (${advocateCount})`
                : 'No advocate assigned'
            }
            detail={
              !hasAdvocate &&
              'Add at least one advocate to Cycle 1 before starting.'
            }
          />
          <ChecklistRow
            tone={allOnboarded ? 'pass' : hasAdvocate ? 'warn' : 'fail'}
            label={
              allOnboarded
                ? 'All assigned advocates fully onboarded'
                : hasAdvocate
                  ? `${unconfirmed.length} advocate${unconfirmed.length === 1 ? '' : 's'} missing bank details`
                  : 'Advocate onboarding not started'
            }
            detail={
              unconfirmed.length > 0 && (
                <span>
                  Unconfirmed:{' '}
                  <span className="font-medium text-foreground">
                    {unconfirmed.map((a) => a.humanName).join(', ')}
                  </span>
                </span>
              )
            }
          />
          <ChecklistRow
            tone={cycle1BudgetConfirmed ? 'pass' : 'fail'}
            label={
              cycle1BudgetConfirmed
                ? `Cycle 1 budget confirmed (${formatNgn(cycle1Budget)})`
                : 'Cycle 1 budget missing'
            }
          />
        </ul>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleStart} disabled={!hasAdvocate}>
            Start Campaign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

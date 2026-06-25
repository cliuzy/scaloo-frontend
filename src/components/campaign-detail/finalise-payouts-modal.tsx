import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Lock } from 'lucide-react'
import { toast } from 'sonner'

import type { CampaignAdvocate } from '#/data/campaign-advocates'
import type { Cycle } from '#/data/cycles'
import { useAuth } from '#/hooks/useAuth'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

export interface FinalisePayoutsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cycle: Cycle | null
  advocates: ReadonlyArray<CampaignAdvocate>
}

interface FallbackStats {
  fallbackAdvocateCount: number
  confirmedAdvocateCount: number
  totalFallbackDays: number
}

// Each advocate's data quality is derived from a stable hash on their id so
// the modal's numbers don't jitter across renders. Real signal will come from
// the backend once destination tracking is wired up.
function deriveFallbackStats(
  advocates: ReadonlyArray<CampaignAdvocate>,
): FallbackStats {
  let fallbackAdvocateCount = 0
  let totalFallbackDays = 0
  for (const advocate of advocates) {
    const hash = Array.from(advocate.id).reduce(
      (acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0,
      0,
    )
    const usesFallback = hash % 3 === 0
    if (usesFallback) {
      fallbackAdvocateCount += 1
      totalFallbackDays += (hash % 4) + 1
    }
  }
  return {
    fallbackAdvocateCount,
    confirmedAdvocateCount: advocates.length - fallbackAdvocateCount,
    totalFallbackDays,
  }
}

function hoursSince(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60)))
}

type CheckTone = 'pass' | 'warn'

function ChecklistRow({
  tone,
  label,
  detail,
}: {
  tone: CheckTone
  label: string
  detail?: React.ReactNode
}) {
  const Icon = tone === 'pass' ? CheckCircle2 : AlertTriangle
  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-md border px-3 py-2',
        tone === 'pass' &&
          'border-(--status-active-border) bg-(--status-active-bg)',
        tone === 'warn' &&
          'border-(--status-pending-border) bg-(--status-pending-bg)',
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          'mt-0.5 size-4 shrink-0',
          tone === 'pass' && 'text-(--status-active-text)',
          tone === 'warn' && 'text-(--status-pending-text)',
        )}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'm-0 text-sm font-medium',
            tone === 'pass' && 'text-(--status-active-text)',
            tone === 'warn' && 'text-(--status-pending-text)',
          )}
        >
          {label}
        </p>
        {detail && <div className="body-sm m-0 mt-0.5">{detail}</div>}
      </div>
    </li>
  )
}

interface FinalisedRecord {
  at: string
  by: string
}

function formatFinalisedTimestamp(iso: string): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export default function FinalisePayoutsModal({
  open,
  onOpenChange,
  cycle,
  advocates,
}: FinalisePayoutsModalProps) {
  const { user } = useAuth()
  const cycleNo = cycle?.cycleNo ?? 0
  const advocateCount = advocates.length

  // Local finalised record — backend persistence ships with the real call.
  // Resets when the modal closes so reopening starts the flow over.
  const [finalised, setFinalised] = useState<FinalisedRecord | null>(null)

  const stats = useMemo(() => deriveFallbackStats(advocates), [advocates])
  const hours = cycle ? hoursSince(cycle.endDate) : 0
  const hoursTone: CheckTone = hours < 24 ? 'warn' : 'pass'

  const handleFinalise = () => {
    if (!cycle) return
    const at = new Date().toISOString()
    const by = user?.name ?? 'Unknown user'
    setFinalised({ at, by })
    toast.info(`Cycle ${cycle.cycleNo} payouts finalised`, {
      description: 'Queued for admin approval in the Payment module.',
    })
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      // Reset on close so reopening doesn't show a stale "finalised" footer.
      setFinalised(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Finalise payouts — Cycle {cycleNo}</DialogTitle>
          <DialogDescription>
            Finalising locks all conversion data for this cycle. Payouts will be
            queued for admin approval in the Payment module.
          </DialogDescription>
        </DialogHeader>

        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          <ChecklistRow tone="pass" label="Cycle status: Ended" />
          <ChecklistRow
            tone={hoursTone}
            label={`Time since cycle end: ${hours} hour${hours === 1 ? '' : 's'}`}
            detail={
              hoursTone === 'warn' &&
              'Some downstream data may still arrive. Finalising now applies fallback to all unconfirmed days.'
            }
          />
          <ChecklistRow
            tone={stats.totalFallbackDays > 0 ? 'warn' : 'pass'}
            label={`Fallback applied: ${stats.totalFallbackDays} day${
              stats.totalFallbackDays === 1 ? '' : 's'
            } across ${stats.fallbackAdvocateCount} advocate${
              stats.fallbackAdvocateCount === 1 ? '' : 's'
            }`}
          />
          <ChecklistRow
            tone="pass"
            label={`Confirmed data only: ${stats.confirmedAdvocateCount} advocate${
              stats.confirmedAdvocateCount === 1 ? '' : 's'
            }`}
          />
          <ChecklistRow
            tone={stats.fallbackAdvocateCount > 0 ? 'warn' : 'pass'}
            label={`Fallback applied: ${stats.fallbackAdvocateCount} advocate${
              stats.fallbackAdvocateCount === 1 ? '' : 's'
            }`}
          />
        </ul>

        {finalised ? (
          <div className="flex items-center justify-between gap-3 rounded-md border border-(--status-paid-border) bg-(--status-paid-bg) px-3 py-2 text-(--status-paid-text)">
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <Lock aria-hidden className="size-4" />
              Payouts finalised — {formatFinalisedTimestamp(
                finalised.at,
              )} by {finalised.by}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleOpenChange(false)}
            >
              Close
            </Button>
          </div>
        ) : (
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleFinalise}
              disabled={!cycle || advocateCount === 0}
            >
              Finalise Payouts for {advocateCount} Advocate
              {advocateCount === 1 ? '' : 's'}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

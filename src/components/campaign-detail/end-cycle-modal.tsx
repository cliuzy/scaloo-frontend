import { Info } from 'lucide-react'
import { toast } from 'sonner'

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

export interface EndCycleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cycle: Cycle | null
}

export default function EndCycleModal({
  open,
  onOpenChange,
  cycle,
}: EndCycleModalProps) {
  const cycleNo = cycle?.cycleNo ?? 0

  const handleEnd = () => {
    if (!cycle) return
    onOpenChange(false)
    toast.info(`Cycle ${cycle.cycleNo} end signal sent`, {
      description:
        'Payout calculations are queued and report submission requests will go out shortly.',
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>End Cycle {cycleNo}?</DialogTitle>
          <DialogDescription>Ending this cycle will:</DialogDescription>
        </DialogHeader>

        <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-sm text-foreground">
          <li>Queue payout calculations for all advocates in this cycle.</li>
          <li>Send report submission requests to all advocates.</li>
          <li>
            Apply fallback conversions for any days without confirmed
            destination data.
          </li>
        </ul>

        <div className="flex items-start gap-2 rounded-md border border-(--status-pending-border) bg-(--status-pending-bg) px-3 py-2 text-(--status-pending-text)">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="m-0 text-sm">
            A &ldquo;Finalise Payouts&rdquo; button will appear after the cycle
            ends. Use it to lock all conversion data and run the final payout
            calculation.
          </p>
        </div>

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
            onClick={handleEnd}
            disabled={!cycle}
          >
            End Cycle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

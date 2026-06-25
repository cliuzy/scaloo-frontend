import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import { AlertCircle } from 'lucide-react'
import { cn } from '#/lib/utils'

export interface DeleteCampaignModalProps {
  open: boolean
  campaignName: string
  hasAdvocateHistory: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function DeleteCampaignModal({
  open,
  campaignName,
  hasAdvocateHistory,
  loading = false,
  onClose,
  onConfirm,
}: DeleteCampaignModalProps) {
  const [confirmChecked, setConfirmChecked] = useState(false)

  // Reset checkbox when modal opens/closes
  useEffect(() => {
    if (!open) {
      setConfirmChecked(false)
    }
  }, [open])

  const isDeleteDisabled = loading || hasAdvocateHistory || !confirmChecked

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent showCloseButton={!hasAdvocateHistory} className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete this campaign?</DialogTitle>
          <DialogDescription>
            This permanently removes the campaign. Campaigns with participation
            history cannot be deleted — close them instead.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warning Section */}
          {hasAdvocateHistory && (
            <div
              className={cn(
                'flex gap-3 rounded-lg border px-3 py-2.5',
                'border-amber-200 bg-amber-50 text-amber-800',
              )}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
              <p className="text-xs font-medium leading-relaxed">
                This campaign has participation history and cannot be deleted.
                Consider closing it instead.
              </p>
            </div>
          )}

          {/* Confirmation Checkbox (only shown if no history) */}
          {!hasAdvocateHistory && (
            <div className="flex items-start gap-2.5 rounded-lg bg-muted/50 p-3">
              <Checkbox
                id="delete-confirm"
                checked={confirmChecked}
                onCheckedChange={(checked: boolean | 'indeterminate') =>
                  setConfirmChecked(checked === true)
                }
              />
              <label
                htmlFor="delete-confirm"
                className="text-xs font-medium leading-relaxed text-muted-foreground cursor-pointer flex-1"
              >
                I understand this cannot be undone and want to permanently
                delete
                <span className="font-semibold text-foreground">
                  {' '}
                  {campaignName}
                </span>
              </label>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleteDisabled}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

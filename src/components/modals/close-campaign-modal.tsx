import type { ConfirmModalProps } from './confirm-modal'
import ConfirmModal from './confirm-modal'

export interface CloseCampaignModalProps extends Omit<
  ConfirmModalProps,
  'title' | 'description' | 'destructive'
> {}

export default function CloseCampaignModal({
  ...props
}: CloseCampaignModalProps) {
  return (
    <ConfirmModal
      title="Close this campaign?"
      description="This will end the active cycle, queue payout calculations, and request reports from all advocates. This cannot be undone."
      confirmLabel="Close Campaign"
      cancelLabel="Cancel"
      destructive={true}
      {...props}
    />
  )
}

export const STATUS_LABELS = {
  active: 'Active',
  pending: 'Pending',
  report_pending: 'Report pending',
  draft: 'Draft',
  paused: 'Paused',
  closed: 'Closed',
  failed: 'Failed',
  forfeited: 'Forfeited',
  approved: 'Approved',
  paid: 'Paid',
  breakout: 'Breakout',
} as const

export type StatusLabelKey = keyof typeof STATUS_LABELS

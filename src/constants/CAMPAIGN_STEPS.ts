// Single source of truth for the campaign-creation stepper.
// Used by /campaigns/new and every sub-step under it.
export const CAMPAIGN_STEPS = [
  { label: 'Brand' },
  { label: 'Campaign Details' },
  { label: 'Audience & Geography' },
  { label: 'Pipeline' },
  { label: 'Restrictions & Budget' },
  { label: 'Add Talent' },
] as const

export type CampaignStep = (typeof CAMPAIGN_STEPS)[number]

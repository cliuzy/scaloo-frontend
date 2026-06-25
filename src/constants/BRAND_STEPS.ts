// Single source of truth for the brand-creation stepper.
// Used by /brands/new when adding a brand as a standalone flow (outside of campaign creation).
export const BRAND_STEPS = [
  { label: 'Brand Details' },
  { label: 'Primary Contact' },
] as const

export type BrandStep = (typeof BRAND_STEPS)[number]

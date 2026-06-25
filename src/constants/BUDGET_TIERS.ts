// Advocate budget tiers shown in the Step 7 budget-category dropdown.
// Tiers above 25% of the current cycle's budget are surfaced but disabled
// (with a tooltip) so the user can still see the full menu.
export const BUDGET_TIERS = [
  { value: 5000, label: '₦5k' },
  { value: 10000, label: '₦10k' },
  { value: 15000, label: '₦15k' },
  { value: 20000, label: '₦20k' },
  { value: 25000, label: '₦25k' },
  { value: 30000, label: '₦30k' },
  { value: 35000, label: '₦35k' },
  { value: 40000, label: '₦40k' },
  { value: 45000, label: '₦45k' },
  { value: 50000, label: '₦50k' },
  { value: 55000, label: '₦55k' },
] as const

export type BudgetTier = (typeof BUDGET_TIERS)[number]

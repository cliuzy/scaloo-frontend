// Industry options shared between brand creation (campaign flow) and the
// /brands management screens. Use the const literals so Zod / TS reflect
// the exact allowed values.
export const INDUSTRIES = [
  'Payments',
  'Banking',
  'Mobility',
  'E-commerce',
  'Wealth management',
  'Lending',
  'Telecoms',
  'Talent',
  'Media',
  'Other',
] as const

export type Industry = (typeof INDUSTRIES)[number]

export const AUDIENCE_TYPES = [
  { value: 'all', label: 'All' },
  { value: 'school_staff', label: 'School Staff' },
  { value: 'students', label: 'Students' },
  { value: 'smes', label: 'SMEs' },
  { value: 'consumers', label: 'Consumers' },
] as const

export type AudienceTypeValue = (typeof AUDIENCE_TYPES)[number]['value']

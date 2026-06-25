// Mock advocate directory used by step 7 (Add Talent). When the user
// types an email that matches one of these entries, the form auto-fills
// the rest of the fields and shows the "Existing advocate found" notice.
// Until the backend is wired up these are the only emails that resolve.
export interface AdvocateRecord {
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
}

export const MOCK_ADVOCATES: ReadonlyArray<AdvocateRecord> = [
  {
    email: 'ada.okeke@example.com',
    firstName: 'Ada',
    lastName: 'Okeke',
    phoneNumber: '+234 802 555 0101',
  },
  {
    email: 'tunde.adebayo@example.com',
    firstName: 'Tunde',
    lastName: 'Adebayo',
    phoneNumber: '+234 803 555 0202',
  },
  {
    email: 'chioma.eze@example.com',
    firstName: 'Chioma',
    lastName: 'Eze',
    phoneNumber: '+234 805 555 0303',
  },
  {
    email: 'ibrahim.musa@example.com',
    firstName: 'Ibrahim',
    lastName: 'Musa',
    phoneNumber: '+234 807 555 0404',
  },
  {
    email: 'amaka.ojo@example.com',
    firstName: 'Amaka',
    lastName: 'Ojo',
    phoneNumber: '+234 808 555 0505',
  },
]

export function findAdvocateByEmail(email: string): AdvocateRecord | undefined {
  const trimmed = email.trim().toLowerCase()
  if (!trimmed) return undefined
  return MOCK_ADVOCATES.find((a) => a.email.toLowerCase() === trimmed)
}

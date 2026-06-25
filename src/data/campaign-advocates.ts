import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import { MOCK_CYCLES } from '#/data/cycles'
import { destinationsForCampaign } from '#/data/campaign-destinations'

// Payment lifecycle for advocate earnings within a cycle. Mirrors the
// STATUS_LABELS keys we already use elsewhere (pending/approved/paid/etc).
export type AdvocatePaymentStatus =
  | 'pending'
  | 'approved'
  | 'paid'
  | 'failed'
  | 'forfeited'

export interface CampaignAdvocate {
  id: string
  campaignId: string
  cycleId: string
  humanId: string
  humanName: string
  trackingLink: string
  destinationId: string | null
  destinationLabel: string | null
  startDate: string
  endDate: string
  totalBudget: number
  totalEarned: number
  // AOC = Anchor Offer Cost. Per-advocate ideal cost per conversion baseline.
  aoc: number
  targetCpa: number
  maxCpa: number
  paymentStatus: AdvocatePaymentStatus
  // Onboarding gate: true once the advocate has confirmed bank details. The
  // Start Campaign checklist flags any advocate whose value is false.
  bankDetailsConfirmed: boolean
}

const FIRST_NAMES = [
  'Ada',
  'Tunde',
  'Chioma',
  'Ibrahim',
  'Amaka',
  'Femi',
  'Zainab',
  'Emeka',
  'Hauwa',
  'Bola',
  'Ifeoma',
  'Yusuf',
] as const
const LAST_NAMES = [
  'Okeke',
  'Adebayo',
  'Eze',
  'Musa',
  'Ojo',
  'Bello',
  'Okafor',
  'Lawal',
  'Nwosu',
  'Akpan',
  'Olaniyan',
  'Aliyu',
] as const

const PAYMENT_CYCLE: ReadonlyArray<AdvocatePaymentStatus> = [
  'paid',
  'paid',
  'approved',
  'pending',
  'pending',
  'failed',
  'forfeited',
]

function deterministicPick<T>(list: ReadonlyArray<T>, seed: number): T {
  const idx = Math.abs(seed) % list.length
  return list[idx]
}

function trackingLinkFor(campaignId: string, advocateIdx: number): string {
  const code = `${campaignId.toLowerCase().replace(/[^a-z0-9]/g, '')}${advocateIdx
    .toString(36)
    .padStart(2, '0')}`
  return `https://scaloo.link/${code}`
}

// Seed ~5 advocates per cycle. The total list is large enough to demo
// pagination and row-detail. All amounts/CPAs are derived from the parent
// cycle so the metric tiles roll up sensibly.
export const MOCK_CAMPAIGN_ADVOCATES: ReadonlyArray<CampaignAdvocate> =
  MOCK_CYCLES.flatMap((cycle, cycleIdx) => {
    const campaign = MOCK_CAMPAIGNS.find((c) => c.id === cycle.campaignId)
    if (!campaign) return []
    const destinations = destinationsForCampaign(campaign.id)
    const advocatesInCycle = Math.max(
      3,
      Math.min(8, Math.round(cycle.humans / Math.max(cycle.cycleNo, 1))),
    )
    return Array.from({ length: advocatesInCycle }, (_, advocateIdx) => {
      const seed = cycleIdx * 17 + advocateIdx * 31
      const first = deterministicPick(FIRST_NAMES, seed)
      const last = deterministicPick(LAST_NAMES, seed + 7)
      const humanId = `HUM-${(seed % 9999).toString().padStart(4, '0')}`
      const dest =
        destinations.length > 0
          ? (destinations[advocateIdx % destinations.length] ?? null)
          : null
      const perAdvocateBudget = Math.round(
        cycle.totalBudget / Math.max(advocatesInCycle, 1),
      )
      const earnedRatio = Math.min(
        1,
        (cycle.totalSpend / Math.max(cycle.totalBudget, 1)) *
          (0.6 + (advocateIdx % 3) * 0.15),
      )
      const totalEarned = Math.round(perAdvocateBudget * earnedRatio)
      const aoc = Math.round(cycle.targetCpa * 0.85)
      return {
        id: `${cycle.id}-A${(advocateIdx + 1).toString().padStart(2, '0')}`,
        campaignId: campaign.id,
        cycleId: cycle.id,
        humanId,
        humanName: `${first} ${last}`,
        trackingLink: trackingLinkFor(campaign.id, cycleIdx * 10 + advocateIdx),
        destinationId: dest?.id ?? null,
        destinationLabel: dest?.label ?? null,
        startDate: cycle.startDate,
        endDate: cycle.endDate,
        totalBudget: perAdvocateBudget,
        totalEarned,
        aoc,
        targetCpa: cycle.targetCpa,
        maxCpa: cycle.maxCpa,
        paymentStatus: deterministicPick(PAYMENT_CYCLE, seed + 3),
        // ~75% onboarded; the remainder triggers the amber warning in the
        // Start Campaign checklist.
        bankDetailsConfirmed: Math.abs(seed) % 4 !== 0,
      }
    })
  })

export function advocatesForCycle(
  cycleId: string,
): ReadonlyArray<CampaignAdvocate> {
  return MOCK_CAMPAIGN_ADVOCATES.filter((a) => a.cycleId === cycleId)
}

import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import type { Campaign } from '#/data/campaigns'

// The mock user list doesn't carry a real humanId yet. To make the talent
// dashboard demoable without backend wiring, each authenticated user gets a
// stable, deterministic slice of MOCK_CAMPAIGNS based on a hash of their id.
// Replace with the real /talent/me/campaigns endpoint when it lands.
function hashUserId(userId: string): number {
  return Array.from(userId).reduce(
    (acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0,
    7,
  )
}

export function talentCampaignsForUser(userId: string): {
  active: ReadonlyArray<Campaign>
  past: ReadonlyArray<Campaign>
} {
  const seed = hashUserId(userId)
  // Active = ongoing (status active or paused) — show ~half of those for the
  // user. Past = closed campaigns — show ~75% of those.
  const allActive = MOCK_CAMPAIGNS.filter(
    (c) => c.status === 'active' || c.status === 'paused',
  )
  const allPast = MOCK_CAMPAIGNS.filter((c) => c.status === 'closed')
  const active = allActive.filter((_, idx) => (idx + seed) % 2 === 0)
  const past = allPast.filter((_, idx) => (idx + seed * 3) % 4 !== 0)
  return { active, past }
}

export interface TalentStats {
  conversionsToday: number
  estimatedEarnings: number
  finalEarnings: number
  paymentStatus: 'pending' | 'approved' | 'paid' | 'failed' | 'forfeited'
}

const PAYMENT_CYCLE: ReadonlyArray<TalentStats['paymentStatus']> = [
  'paid',
  'paid',
  'approved',
  'pending',
  'pending',
  'failed',
  'forfeited',
]

// Per-campaign stats are stable per (campaign.id, userId) pair so the numbers
// don't jitter between renders.
export function talentStatsFor(
  campaign: Campaign,
  userId: string,
): TalentStats {
  const seed = hashUserId(`${userId}:${campaign.id}`)
  const conversionsToday = 1 + (seed % 6)
  const estimatedRatio = 0.05 + (seed % 7) * 0.02
  const estimatedEarnings = Math.round(
    Math.max(8_000, campaign.totalBudget * estimatedRatio * 0.01),
  )
  const finalEarnings = Math.round(
    Math.max(20_000, campaign.totalSpend * estimatedRatio),
  )
  const paymentStatus = PAYMENT_CYCLE[seed % PAYMENT_CYCLE.length] ?? 'pending'
  return {
    conversionsToday,
    estimatedEarnings,
    finalEarnings,
    paymentStatus,
  }
}

// ─── cycle-detail page mocks ───────────────────────────────────────────────
//
// These mirror the shape we'll get from the backend once advocate / leads /
// destinations endpoints land, but live entirely inside the talent feature so
// the cycle page builds against `dev` without depending on the campaign
// detail stack.

export interface TalentAdvocateView {
  id: string
  trackingLink: string
  totalEarned: number
  totalBudget: number
  aoc: number
  targetCpa: number
  maxCpa: number
}

export interface TalentDestinationView {
  id: string
  label: string
  url: string
}

export interface TalentLeadView {
  id: string
  capturedAt: string
  isValid: boolean
  kpbBonus: number
  kpbOptionsTriggered: number
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const TRAFFIC_DESTINATION_PRESETS: ReadonlyArray<ReadonlyArray<string>> = [
  ['Installs', 'Sign-ups'],
  ['Downloads', 'Open Account'],
  ['WhatsApp Opt-in', 'Web Visit'],
  ['Form Fill', 'App Install'],
]

export function talentDestinationsForCampaign(
  campaign: Campaign,
): ReadonlyArray<TalentDestinationView> {
  if (campaign.pipelineType !== 'traffic') return []
  const seed = hashUserId(campaign.id)
  const labels = TRAFFIC_DESTINATION_PRESETS[
    seed % TRAFFIC_DESTINATION_PRESETS.length
  ] ?? ['Primary']
  return labels.map((label, idx) => ({
    id: `${campaign.id}-D${idx + 1}`,
    label,
    url: `https://example.com/${slug(label)}`,
  }))
}

// One synthetic advocate row per (cycle, user). Tracking link is stable so
// copying twice yields the same URL.
export function talentAdvocateRowFor(
  cycle: {
    id: string
    campaignId: string
    totalBudget: number
    targetCpa: number
    maxCpa: number
  },
  userId: string,
): TalentAdvocateView {
  const seed = hashUserId(`${userId}:${cycle.id}`)
  const code = `${slug(cycle.campaignId)}${(seed % 9999)
    .toString(36)
    .padStart(2, '0')}`
  const totalBudget = Math.round(cycle.totalBudget * 0.08)
  const totalEarned = Math.round(totalBudget * (0.55 + (seed % 6) * 0.05))
  return {
    id: `talent-${cycle.id}-${(seed % 100).toString(36)}`,
    trackingLink: `https://scaloo.link/${code}`,
    totalEarned,
    totalBudget,
    aoc: Math.round(cycle.targetCpa * 0.85),
    targetCpa: cycle.targetCpa,
    maxCpa: cycle.maxCpa,
  }
}

export function talentLeadsForCycle(
  cycleId: string,
  userId: string,
): ReadonlyArray<TalentLeadView> {
  const seed = hashUserId(`${userId}:${cycleId}`)
  const count = 6 + (seed % 8)
  return Array.from({ length: count }, (_, idx) => {
    const leadSeed = hashUserId(`${userId}:${cycleId}:${idx}`)
    const day = ((leadSeed % 26) + 1).toString().padStart(2, '0')
    const hour = (leadSeed % 18).toString().padStart(2, '0')
    const isValid = leadSeed % 4 !== 0
    return {
      id: `${cycleId}-tl-${idx + 1}`,
      capturedAt: `2026-05-${day}T${hour}:00:00.000Z`,
      isValid,
      kpbBonus: isValid ? 1500 + (leadSeed % 6) * 250 : 0,
      kpbOptionsTriggered: leadSeed % 4,
    }
  })
}

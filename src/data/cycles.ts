import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import type { CampaignStatus } from '#/data/campaigns'

export interface Cycle {
  id: string
  campaignId: string
  campaignName: string
  brand: string
  cycleNo: number
  cycleLength: number
  startDate: string
  endDate: string
  humans: number
  totalBudget: number
  totalSpend: number
  targetCpa: number
  maxCpa: number
  avgCpa: number
  ctr: number
  avgPerformance: number
  status: CampaignStatus
}

const CYCLE_LENGTH_DAYS = 28

function addDays(iso: string, days: number): string {
  const date = new Date(iso)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

// Derive cycles from each campaign: each campaign has `cycleCount` cycles of
// roughly 28 days, with budget/spend split evenly. Status: earlier cycles
// closed, latest follows the parent campaign status.
export const MOCK_CYCLES: ReadonlyArray<Cycle> = MOCK_CAMPAIGNS.flatMap(
  (campaign) => {
    const perCycleBudget = Math.round(
      campaign.totalBudget / campaign.cycleCount,
    )
    const perCycleSpend = Math.round(campaign.totalSpend / campaign.cycleCount)
    const perCycleHumans = Math.max(
      1,
      Math.round(campaign.humans / campaign.cycleCount),
    )
    return Array.from({ length: campaign.cycleCount }, (_, index) => {
      const cycleNo = index + 1
      const start = addDays(campaign.startDate, index * CYCLE_LENGTH_DAYS)
      const end = addDays(start, CYCLE_LENGTH_DAYS - 1)
      const isFinalCycle = cycleNo === campaign.cycleCount
      const status: CampaignStatus = isFinalCycle ? campaign.status : 'closed'
      const performanceJitter = isFinalCycle ? 0 : index * 3
      const ctr = Math.max(0, campaign.ctr - performanceJitter * 0.15)
      const avgCpa = Math.round(
        (campaign.targetCpa + campaign.maxCpa) / 2 - performanceJitter * 10,
      )
      return {
        id: `${campaign.id}-C${cycleNo}`,
        campaignId: campaign.id,
        campaignName: campaign.name,
        brand: campaign.brand,
        cycleNo,
        cycleLength: CYCLE_LENGTH_DAYS,
        startDate: start,
        endDate: end,
        humans: perCycleHumans,
        totalBudget: perCycleBudget,
        totalSpend: status === 'draft' ? 0 : perCycleSpend,
        targetCpa: campaign.targetCpa,
        maxCpa: campaign.maxCpa,
        avgCpa,
        ctr: Number(ctr.toFixed(1)),
        avgPerformance: Math.max(
          0,
          campaign.avgPerformance - performanceJitter,
        ),
        status,
      }
    })
  },
)

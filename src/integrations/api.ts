import { MOCK_BRANDS } from '#/data/brands'
import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import { MOCK_CYCLES } from '#/data/cycles'
import type { Brand } from '#/data/brands'
import type { Campaign } from '#/data/campaigns'
import type { Cycle } from '#/data/cycles'

// Mock API surface. Each function returns a typed Promise so call sites can
// switch to real fetch() implementations without changing consumers.
// Real endpoints land in a follow-up; see AGENT.md → API client conventions.

const SIMULATED_LATENCY_MS = 200

function delayed<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    window.setTimeout(() => resolve(value), SIMULATED_LATENCY_MS),
  )
}

export interface DashboardSummary {
  budgetAllocated: number
  budgetSpend: number
  humansEngaged: number
  totalConversions: number
  avgCyclesPerCampaign: number
  budgetSpendDelta: number
  humansEngagedDelta: number
  conversionsDelta: number
}

function computeSummary(): DashboardSummary {
  const active = MOCK_CAMPAIGNS.filter((c) => c.status === 'active')
  const budgetAllocated = active.reduce((sum, c) => sum + c.totalBudget, 0)
  const budgetSpend = active.reduce((sum, c) => sum + c.totalSpend, 0)
  const humansEngaged = active.reduce((sum, c) => sum + c.humans, 0)
  const totalConversions = MOCK_CAMPAIGNS.reduce(
    (sum, c) => sum + Math.round(c.totalSpend / Math.max(c.targetCpa, 1)),
    0,
  )
  const avgCyclesPerCampaign =
    MOCK_CAMPAIGNS.length === 0
      ? 0
      : MOCK_CAMPAIGNS.reduce((sum, c) => sum + c.cycleCount, 0) /
        MOCK_CAMPAIGNS.length

  return {
    budgetAllocated,
    budgetSpend,
    humansEngaged,
    totalConversions,
    avgCyclesPerCampaign: Number(avgCyclesPerCampaign.toFixed(1)),
    budgetSpendDelta: 12.4,
    humansEngagedDelta: 5.8,
    conversionsDelta: -2.1,
  }
}

export const api = {
  dashboard: {
    summary: (): Promise<DashboardSummary> => delayed(computeSummary()),
  },
  campaigns: {
    list: (): Promise<ReadonlyArray<Campaign>> => delayed(MOCK_CAMPAIGNS),
  },
  cycles: {
    list: (): Promise<ReadonlyArray<Cycle>> => delayed(MOCK_CYCLES),
  },
  brands: {
    list: (): Promise<ReadonlyArray<Brand>> => delayed(MOCK_BRANDS),
  },
}

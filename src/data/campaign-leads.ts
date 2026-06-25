import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import { MOCK_CYCLES } from '#/data/cycles'
import { advocatesForCycle } from '#/data/campaign-advocates'

export interface CampaignLead {
  id: string
  campaignId: string
  cycleId: string
  // Email or phone, whichever is the lead identifier.
  identifier: string
  advocateId: string
  advocateName: string
  capturedAt: string
  isValid: boolean
  kpbBonus: number
  destinationLabel: string | null
}

const DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'proton.me'] as const

function emailFor(name: string, seed: number): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z]+/g, '.')
    .replace(/^\.|\.$/g, '')
  const domain = DOMAINS[Math.abs(seed) % DOMAINS.length]
  return `${slug}${(seed % 90) + 10}@${domain}`
}

function iso(year: number, month: number, day: number, hour: number): string {
  const m = month.toString().padStart(2, '0')
  const d = day.toString().padStart(2, '0')
  const h = hour.toString().padStart(2, '0')
  return `${year}-${m}-${d}T${h}:30:00.000Z`
}

// Only Lead-pipeline campaigns generate leads. Each cycle gets ~10–18 leads
// across its advocates so the leads table and the Valid/Not-Valid filter are
// demoable.
export const MOCK_CAMPAIGN_LEADS: ReadonlyArray<CampaignLead> =
  MOCK_CYCLES.flatMap((cycle, cycleIdx) => {
    const campaign = MOCK_CAMPAIGNS.find((c) => c.id === cycle.campaignId)
    if (!campaign || campaign.pipelineType !== 'lead') return []
    const advocates = advocatesForCycle(cycle.id)
    if (advocates.length === 0) return []
    const leadCount = 10 + (cycleIdx % 8)
    return Array.from({ length: leadCount }, (_, leadIdx) => {
      const advocate = advocates[leadIdx % advocates.length]
      const seed = cycleIdx * 23 + leadIdx * 13
      const isValid = leadIdx % 5 !== 0
      const day = ((leadIdx * 3) % 28) + 1
      const hour = (leadIdx * 5) % 24
      const fakeFirst = ['Aisha', 'David', 'Grace', 'Kunle', 'Maryam', 'Tobi'][
        seed % 6
      ]
      const fakeLast = ['Daniel', 'Onuoha', 'Adesina', 'Yakubu', 'Idowu'][
        seed % 5
      ]
      const fullName = `${fakeFirst} ${fakeLast}`
      return {
        id: `${cycle.id}-L${(leadIdx + 1).toString().padStart(2, '0')}`,
        campaignId: campaign.id,
        cycleId: cycle.id,
        identifier: emailFor(fullName, seed),
        advocateId: advocate.id,
        advocateName: advocate.humanName,
        capturedAt: iso(2026, (cycleIdx % 6) + 1, day, hour),
        isValid,
        kpbBonus: isValid ? 1500 + (seed % 8) * 250 : 0,
        destinationLabel: advocate.destinationLabel,
      }
    })
  })

export function leadsForCycle(cycleId: string): ReadonlyArray<CampaignLead> {
  return MOCK_CAMPAIGN_LEADS.filter((l) => l.cycleId === cycleId)
}

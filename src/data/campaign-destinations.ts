import { MOCK_CAMPAIGNS } from '#/data/campaigns'

// Traffic-pipeline campaigns expose a destination filter row above the
// advocates table. The labels here are the same strings the user would have
// entered in step 5a (Traffic Pipeline configuration) — we don't persist that
// yet, so they're seeded deterministically per Traffic campaign.
const PRESETS: ReadonlyArray<ReadonlyArray<string>> = [
  ['Installs', 'Sign-ups'],
  ['Downloads', 'Open Account'],
  ['WhatsApp Opt-in', 'Web Visit'],
  ['Form Fill', 'App Install'],
]

export interface CampaignDestination {
  id: string
  campaignId: string
  label: string
}

export const MOCK_CAMPAIGN_DESTINATIONS: ReadonlyArray<CampaignDestination> =
  MOCK_CAMPAIGNS.filter((c) => c.pipelineType === 'traffic').flatMap(
    (campaign, idx) => {
      const labels = PRESETS[idx % PRESETS.length] ?? ['Primary']
      return labels.map((label, i) => ({
        id: `${campaign.id}-D${i + 1}`,
        campaignId: campaign.id,
        label,
      }))
    },
  )

export function destinationsForCampaign(
  campaignId: string,
): ReadonlyArray<CampaignDestination> {
  return MOCK_CAMPAIGN_DESTINATIONS.filter((d) => d.campaignId === campaignId)
}

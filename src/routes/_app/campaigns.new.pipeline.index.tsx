import { useMemo, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ClipboardList, Link2 } from 'lucide-react'
import { z } from 'zod'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import Stepper from '#/components/forms/stepper'
import SelectableCard from '#/components/shared/selectable-card'
import { MOCK_BRANDS } from '#/data/brands'

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
  // Forwarded from step 3 so step 7 can compute the 25% tier cap.
  cycle1Budget: z.string().optional(),
  // Audience selections, passed through from step 4 so step 6 can seed its
  // location spend-caps list. Encoded as csv strings.
  campuses: z.string().optional(),
  states: z.string().optional(),
  zones: z.string().optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/pipeline/')({
  validateSearch: searchSchema,
  component: PipelineStep,
})

type PipelineKind = 'traffic' | 'lead'

function SelectedBrandBanner({
  shortcode,
  name,
}: {
  shortcode: string
  name: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-(--surface-muted) px-3 py-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
      >
        {shortcode}
      </span>
      <p className="body-sm m-0">
        Configuring pipeline for{' '}
        <span className="font-semibold text-foreground">{name}</span>
      </p>
    </div>
  )
}

function PipelineStep() {
  const search = Route.useSearch()
  const [selected, setSelected] = useState<PipelineKind | null>(null)

  const brand = useMemo(() => {
    if (!search.brand) return null
    if (search.brand === 'new') {
      if (!search.brandName || !search.brandShortcode) return null
      return { name: search.brandName, shortcode: search.brandShortcode }
    }
    const existing = MOCK_BRANDS.find((b) => b.id === search.brand)
    return existing
      ? { name: existing.name, shortcode: existing.shortcode }
      : null
  }, [search])

  const backSearch = useMemo(
    () => ({
      brand: search.brand,
      brandName: search.brandName,
      brandShortcode: search.brandShortcode,
      cycle1Budget: search.cycle1Budget,
      campuses: search.campuses,
      states: search.states,
      zones: search.zones,
    }),
    [search],
  )

  const navigate = useNavigate()

  const handleNext = () => {
    // Feedback build: clicking Next is a free pass. Lead config is a Sprint 3
    // task; everything else (incl. no pick) defaults to the traffic path.
    if (selected === 'lead') {
      console.warn('Lead pipeline configuration coming in a follow-up.')
      return
    }
    navigate({
      to: ROUTES.campaignsNewPipelineTraffic,
      search: backSearch,
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={3} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Choose your campaign pipeline</h1>
        <p className="body-md m-0 text-muted-foreground">
          The pipeline you select determines how conversions are tracked and how
          advocates earn.
        </p>
      </div>

      {brand && (
        <div className="mt-6">
          <SelectedBrandBanner shortcode={brand.shortcode} name={brand.name} />
        </div>
      )}

      <div
        role="radiogroup"
        aria-label="Campaign pipeline"
        className="mt-8 grid gap-4 md:grid-cols-2"
      >
        <SelectableCard
          icon={Link2}
          heading="Traffic Pipeline"
          body="Advocates share a unique link that drives traffic to your app, website, or page. Conversions are tracked as click-throughs or completed actions at the destination."
          selected={selected === 'traffic'}
          onSelect={() => setSelected('traffic')}
        />
        <SelectableCard
          icon={ClipboardList}
          heading="Lead Pipeline"
          body="Advocates share a link that opens a qualification form. Prospects fill the form and are classified as leads before being routed to your destination."
          selected={selected === 'lead'}
          onSelect={() => setSelected('lead')}
        />
      </div>

      <div className="mt-8 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="outline">
          <Link to={ROUTES.campaignsNewAudience} search={backSearch}>
            Back
          </Link>
        </Button>
        <Button type="button" onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  )
}

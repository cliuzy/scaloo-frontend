import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Building2, PlusCircle } from 'lucide-react'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import Stepper from '#/components/forms/stepper'
import SelectableCard from '#/components/shared/selectable-card'

export const Route = createFileRoute('/_app/campaigns/new/')({
  component: NewCampaignBrandStep,
})

type BrandSource = 'existing' | 'new'

function NewCampaignBrandStep() {
  const [source, setSource] = useState<BrandSource | null>(null)
  const navigate = useNavigate()

  const handleNext = () => {
    // Feedback build: clicking Next is a free pass. With no pick we default
    // to the existing-brand path.
    if (source === 'new') {
      navigate({ to: ROUTES.campaignsNewBrandNew })
      return
    }
    navigate({ to: ROUTES.campaignsNewBrand })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={0} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Start a new campaign</h1>
        <p className="body-md m-0 text-muted-foreground">
          Is this campaign for an existing brand or a new one?
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <SelectableCard
          icon={Building2}
          heading="Existing brand"
          body="Select from brands already on the platform"
          selected={source === 'existing'}
          onSelect={() => setSource('existing')}
        />
        <SelectableCard
          icon={PlusCircle}
          heading="New brand"
          body="Create a new brand profile first, then set up the campaign"
          selected={source === 'new'}
          onSelect={() => setSource('new')}
        />
      </div>

      <div className="mt-8 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="ghost">
          <Link to={ROUTES.dashboard}>Cancel</Link>
        </Button>
        <Button type="button" onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  )
}

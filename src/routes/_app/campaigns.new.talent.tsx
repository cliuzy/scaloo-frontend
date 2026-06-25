import { useMemo, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { CheckCircle2, X } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { BUDGET_TIERS } from '#/constants/BUDGET_TIERS'
import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { cn, formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import FormField from '#/components/forms/form-field'
import Stepper from '#/components/forms/stepper'
import { MOCK_BRANDS } from '#/data/brands'
import { findAdvocateByEmail } from '#/data/advocates'

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
  cycle1Budget: z.string().optional(),
  campuses: z.string().optional(),
  states: z.string().optional(),
  zones: z.string().optional(),
  pipeline: z.enum(['traffic', 'lead']).optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/talent')({
  validateSearch: searchSchema,
  component: TalentStep,
})

interface AdvocateRow {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  budget: number
  isExisting: boolean
}

function initialsOf(first: string, last: string): string {
  const f = first.trim().charAt(0).toUpperCase()
  const l = last.trim().charAt(0).toUpperCase()
  return `${f}${l}` || '?'
}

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
        Adding advocates to{' '}
        <span className="font-semibold text-foreground">{name}</span>
      </p>
    </div>
  )
}

interface BudgetTierSelectProps {
  value: string
  onValueChange: (next: string) => void
  cap: number | null
}

function BudgetTierSelect({
  value,
  onValueChange,
  cap,
}: BudgetTierSelectProps) {
  return (
    <Select value={value || undefined} onValueChange={onValueChange}>
      <SelectTrigger id="budget-category" aria-required>
        <SelectValue placeholder="Choose a tier" />
      </SelectTrigger>
      <SelectContent>
        <TooltipProvider delayDuration={150}>
          {BUDGET_TIERS.map((tier) => {
            const exceeds = cap !== null && tier.value > cap
            if (exceeds) {
              return (
                <Tooltip key={tier.value}>
                  <TooltipTrigger asChild>
                    {/* Wrap the disabled item so the tooltip target still
                        catches hover/focus. */}
                    <div className="cursor-not-allowed">
                      <SelectItem
                        value={String(tier.value)}
                        disabled
                        className="opacity-60"
                      >
                        {tier.label}
                      </SelectItem>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    Exceeds 25% of the cycle budget limit
                  </TooltipContent>
                </Tooltip>
              )
            }
            return (
              <SelectItem key={tier.value} value={String(tier.value)}>
                {tier.label}
              </SelectItem>
            )
          })}
        </TooltipProvider>
      </SelectContent>
    </Select>
  )
}

interface AdvocateListItemProps {
  advocate: AdvocateRow
  onRemove: (id: string) => void
}

function AdvocateListItem({ advocate, onRemove }: AdvocateListItemProps) {
  const fullName = `${advocate.firstName} ${advocate.lastName}`.trim()
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--accent) text-xs font-semibold text-(--accent-foreground)"
      >
        {initialsOf(advocate.firstName, advocate.lastName)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-sm font-medium text-foreground">
          {fullName || advocate.email}
        </p>
        <p className="body-sm m-0 truncate">{advocate.email}</p>
      </div>
      <span className="inline-flex items-center rounded-full border border-(--status-active-border) bg-(--status-active-bg) px-2 py-0.5 text-[11px] font-medium text-(--status-active-text) tabular-nums">
        {formatNgn(advocate.budget)}
      </span>
      <button
        type="button"
        onClick={() => onRemove(advocate.id)}
        className="text-[13px] text-muted-foreground hover:text-destructive"
      >
        Remove
      </button>
    </div>
  )
}

function TalentStep() {
  const search = Route.useSearch()
  const navigate = useNavigate()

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

  const cycle1Budget = useMemo(() => {
    if (!search.cycle1Budget) return null
    const parsed = Number(search.cycle1Budget)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }, [search.cycle1Budget])

  const tierCap = cycle1Budget !== null ? cycle1Budget * 0.25 : null

  // Back routes to step 6 (restrictions) so the user can adjust the geo /
  // category gates without losing this step's local draft state.
  const backSearch = useMemo(
    () => ({
      brand: search.brand,
      brandName: search.brandName,
      brandShortcode: search.brandShortcode,
      cycle1Budget: search.cycle1Budget,
      campuses: search.campuses,
      states: search.states,
      zones: search.zones,
      pipeline: search.pipeline,
    }),
    [search],
  )

  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [budget, setBudget] = useState('')
  const [matchedExisting, setMatchedExisting] = useState(false)
  const [advocates, setAdvocates] = useState<AdvocateRow[]>([])

  const handleEmailBlur = () => {
    const found = findAdvocateByEmail(email)
    if (found) {
      setFirstName(found.firstName)
      setLastName(found.lastName)
      setPhoneNumber(found.phoneNumber)
      setMatchedExisting(true)
    } else {
      setMatchedExisting(false)
    }
  }

  // If the user edits the email after a match, drop the "existing" notice
  // so it doesn't lie about a stale lookup.
  const handleEmailChange = (next: string) => {
    setEmail(next)
    if (matchedExisting) setMatchedExisting(false)
  }

  const resetForm = () => {
    setEmail('')
    setFirstName('')
    setLastName('')
    setPhoneNumber('')
    setBudget('')
    setMatchedExisting(false)
  }

  const formComplete =
    email.trim() !== '' &&
    firstName.trim() !== '' &&
    lastName.trim() !== '' &&
    phoneNumber.trim() !== '' &&
    budget !== ''

  const alreadyAdded = useMemo(
    () => new Set(advocates.map((a) => a.email.toLowerCase())),
    [advocates],
  )
  const duplicate = alreadyAdded.has(email.trim().toLowerCase())
  const canAdd = formComplete && !duplicate

  const handleAdd = () => {
    if (!canAdd) return
    const budgetNum = Number(budget)
    setAdvocates((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumber.trim(),
        budget: budgetNum,
        isExisting: matchedExisting,
      },
    ])
    resetForm()
  }

  const handleRemove = (id: string) => {
    setAdvocates((prev) => prev.filter((a) => a.id !== id))
  }

  // Both footer actions navigate the user out of the wizard. We don't have
  // a real campaign id yet, so we route to the campaigns list and surface
  // the right confirmation toast. The TODO is wiring this to a real id
  // once the create-campaign endpoint exists.
  const finishSetup = () => {
    toast.info('Campaign setup complete', {
      description:
        advocates.length === 0
          ? 'Add at least one advocate before starting the campaign.'
          : `${advocates.length} advocate${advocates.length === 1 ? '' : 's'} assigned.`,
    })
    navigate({ to: ROUTES.campaigns })
  }
  const goToDashboard = () => {
    toast.info('Saved as draft', {
      description: 'You can add more advocates from the campaign page.',
    })
    navigate({ to: ROUTES.campaigns })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={5} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Add advocates to this campaign</h1>
        <p className="body-md m-0 text-muted-foreground">
          Advocates will be notified and receive their campaign link when the
          campaign starts.
        </p>
      </div>

      {brand && (
        <div className="mt-6">
          <SelectedBrandBanner shortcode={brand.shortcode} name={brand.name} />
        </div>
      )}

      <p className="mt-6 mb-0 text-sm font-medium text-foreground">
        Advocates added:{' '}
        <span className="tabular-nums">{advocates.length}</span>
      </p>

      <section className="mt-4 rounded-lg border border-border bg-card p-4">
        <h2 className="heading-md m-0">Add an advocate</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField
            label="Email"
            htmlFor="advocate-email"
            required
            error={
              duplicate ? 'This advocate is already on the list.' : undefined
            }
          >
            <Input
              id="advocate-email"
              type="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="advocate@example.com"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              onBlur={handleEmailBlur}
              aria-required
              aria-invalid={duplicate}
            />
          </FormField>

          <FormField
            label="Phone Number / WhatsApp"
            htmlFor="advocate-phone"
            required
          >
            <Input
              id="advocate-phone"
              type="tel"
              inputMode="tel"
              placeholder="+234 800 000 0000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              aria-required
            />
          </FormField>

          <FormField label="First Name" htmlFor="advocate-first" required>
            <Input
              id="advocate-first"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              aria-required
            />
          </FormField>

          <FormField label="Last Name" htmlFor="advocate-last" required>
            <Input
              id="advocate-last"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              aria-required
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField
              label="Budget Category"
              htmlFor="budget-category"
              required
              helper={
                tierCap !== null
                  ? `Tiers above ${formatNgn(tierCap)} (25% of cycle 1) are disabled.`
                  : undefined
              }
            >
              <BudgetTierSelect
                value={budget}
                onValueChange={setBudget}
                cap={tierCap}
              />
            </FormField>
          </div>
        </div>

        {matchedExisting && (
          <p
            className={cn(
              'mt-4 flex items-center gap-2 rounded-md border px-3 py-2 text-sm',
              'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text)',
            )}
          >
            <CheckCircle2 aria-hidden className="size-4" />
            Existing advocate found — budget category required.
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <Button type="button" onClick={handleAdd} disabled={!canAdd}>
            Add Advocate
          </Button>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="heading-md m-0">Added advocates</h2>
        {advocates.length === 0 ? (
          <p className="body-sm m-0 mt-2">
            No advocates added yet. Fill the form above to add your first.
          </p>
        ) : (
          <div className="mt-2 max-h-96 space-y-2 overflow-y-auto pr-1">
            {advocates.map((advocate) => (
              <AdvocateListItem
                key={advocate.id}
                advocate={advocate}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </section>

      <p className="body-sm mt-8 m-0 italic">
        A campaign can exist without advocates, but it cannot be started until
        at least one advocate is assigned.
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-6">
        <Button asChild variant="ghost">
          <Link to={ROUTES.campaignsNewRestrictions} search={backSearch}>
            <X aria-hidden className="size-4" />
            Back
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" onClick={goToDashboard}>
            Go to Dashboard
          </Button>
          <Button type="button" onClick={finishSetup}>
            Finish setup
          </Button>
        </div>
      </div>
    </div>
  )
}

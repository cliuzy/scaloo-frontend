import { useMemo } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Textarea } from '#/components/ui/textarea'
import CharacterCounter from '#/components/forms/character-counter'
import FormField from '#/components/forms/form-field'
import Stepper from '#/components/forms/stepper'
import { MOCK_BRANDS } from '#/data/brands'

const NAME_LIMIT = 60
const DESCRIPTION_LIMIT = 300

const URGENCY_OPTIONS = [
  { value: 'low', label: 'Low — Less than 100 conversions/day' },
  { value: 'medium', label: 'Medium — 100 to 300 conversions/day' },
  { value: 'high', label: 'High — More than 300 conversions/day' },
] as const

const OBJECTIVE_OPTIONS = [
  { value: 'traffic', label: 'Traffic' },
  { value: 'lead_generation', label: 'Lead Generation' },
  { value: 'sales', label: 'Sales' },
  { value: 'users', label: 'Users' },
  { value: 'advocate', label: 'Advocate' },
] as const

const detailsSchema = z
  .object({
    campaignName: z
      .string()
      .min(1, 'Campaign name is required')
      .max(NAME_LIMIT, `Maximum ${NAME_LIMIT} characters`),
    description: z
      .string()
      .max(DESCRIPTION_LIMIT, `Maximum ${DESCRIPTION_LIMIT} characters`),
    totalBudget: z.coerce
      .number({ message: 'Enter a budget greater than 0' })
      .positive('Enter a budget greater than 0'),
    urgency: z.enum(['low', 'medium', 'high'], {
      message: 'Select an urgency',
    }),
    objective: z.enum(
      ['traffic', 'lead_generation', 'sales', 'users', 'advocate'],
      { message: 'Select an objective' },
    ),
    cycle1Budget: z.coerce
      .number({ message: 'Enter a cycle budget greater than 0' })
      .positive('Enter a cycle budget greater than 0'),
    cycle1Length: z.coerce
      .number({ message: 'Cycle length must be between 5 and 10 days' })
      .min(5, 'Cycle length must be between 5 and 10 days')
      .max(10, 'Cycle length must be between 5 and 10 days'),
  })
  .refine((data) => data.cycle1Budget <= data.totalBudget, {
    message: 'Cycle budget cannot exceed the total campaign budget',
    path: ['cycle1Budget'],
  })

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/details')({
  validateSearch: searchSchema,
  component: CampaignDetailsStep,
})

function firstErrorMessage(errors: ReadonlyArray<unknown>): string | undefined {
  const first = errors[0]
  if (!first) return undefined
  if (typeof first === 'string') return first
  if (typeof first === 'object' && 'message' in first) {
    const message = (first as { message: unknown }).message
    if (typeof message === 'string') return message
  }
  return undefined
}

interface SelectedBrandView {
  name: string
  shortcode: string
}

function resolveBrand(search: {
  brand?: string
  brandName?: string
  brandShortcode?: string
}): SelectedBrandView | null {
  if (!search.brand) return null
  if (search.brand === 'new') {
    if (!search.brandName || !search.brandShortcode) return null
    return { name: search.brandName, shortcode: search.brandShortcode }
  }
  const existing = MOCK_BRANDS.find((b) => b.id === search.brand)
  if (!existing) return null
  return { name: existing.name, shortcode: existing.shortcode }
}

function SelectedBrandBadge({
  brand,
  changeHref,
}: {
  brand: SelectedBrandView
  changeHref: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-(--surface-muted) px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
        >
          {brand.shortcode}
        </span>
        <div className="min-w-0">
          <p className="m-0 truncate text-[14px] font-semibold text-foreground">
            {brand.name}
          </p>
          <p className="body-sm m-0">Selected brand</p>
        </div>
      </div>
      <Link
        to={changeHref}
        className="shrink-0 text-[13px] text-muted-foreground no-underline hover:text-foreground hover:underline"
      >
        Change
      </Link>
    </div>
  )
}

function MissingBrandNotice() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-(--status-pending-border) bg-(--status-pending-bg) px-4 py-3">
      <p className="body-sm m-0 text-(--status-pending-text)">
        No brand selected. Go back and choose or create one before filling in
        campaign details.
      </p>
      <Button asChild variant="outline" size="sm">
        <Link to={ROUTES.campaignsNew}>Back to brand step</Link>
      </Button>
    </div>
  )
}

function CampaignDetailsStep() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const selectedBrand = useMemo(() => resolveBrand(search), [search])
  const backHref =
    search.brand === 'new'
      ? ROUTES.campaignsNewBrandNew
      : ROUTES.campaignsNewBrand
  const changeHref = ROUTES.campaignsNewBrand

  const form = useForm({
    defaultValues: {
      campaignName: '',
      description: '',
      totalBudget: '',
      urgency: '',
      objective: '',
      cycle1Budget: '',
      cycle1Length: '',
    },
    validators: {
      onChange: detailsSchema,
      onSubmit: detailsSchema,
    },
    onSubmit: async ({ value }) => {
      // TODO: persist the full draft via router search params or a draft
      // endpoint so a back-nav restores the form fields.
      // Forward cycle1Budget downstream so step 7 can compute the 25% tier
      // cap for advocate budget categories.
      const cycle1BudgetNum = Number(value.cycle1Budget)
      navigate({
        to: ROUTES.campaignsNewAudience,
        search: {
          brand: search.brand,
          brandName: search.brandName,
          brandShortcode: search.brandShortcode,
          cycle1Budget: Number.isFinite(cycle1BudgetNum)
            ? String(cycle1BudgetNum)
            : undefined,
        },
      })
    },
  })

  // Feedback build: every field stays editable (no formIsReady gate) so the
  // reviewer can fill the form without first picking a brand.

  // Feedback build: clicking Next is a free pass — advance regardless of
  // validation, forwarding the brand context + budget that happen to be set.
  const handleFreePass = () => {
    const rawCycleBudget = form.state.values.cycle1Budget
    const cycle1BudgetNum = Number(rawCycleBudget)
    navigate({
      to: ROUTES.campaignsNewAudience,
      search: {
        brand: search.brand,
        brandName: search.brandName,
        brandShortcode: search.brandShortcode,
        cycle1Budget:
          rawCycleBudget !== '' && Number.isFinite(cycle1BudgetNum)
            ? String(cycle1BudgetNum)
            : undefined,
      },
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={1} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Campaign details</h1>
        <p className="body-md m-0 text-muted-foreground">
          Set the campaign-level details and your first cycle. You can add more
          cycles after the campaign goes live.
        </p>
      </div>

      <div className="mt-6">
        {selectedBrand ? (
          <SelectedBrandBadge brand={selectedBrand} changeHref={changeHref} />
        ) : (
          <MissingBrandNotice />
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
        noValidate
        className="mt-8 space-y-6"
      >
        <form.Field name="campaignName">
          {(field) => {
            const showError =
              field.state.meta.isBlurred && field.state.meta.errors.length > 0
            return (
              <FormField
                label="Campaign Name"
                htmlFor={field.name}
                required
                error={
                  showError
                    ? firstErrorMessage(field.state.meta.errors)
                    : undefined
                }
              >
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  maxLength={NAME_LIMIT}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  aria-required
                  aria-invalid={showError}
                  required
                />
                <CharacterCounter value={field.state.value} max={NAME_LIMIT} />
              </FormField>
            )
          }}
        </form.Field>

        <form.Field name="description">
          {(field) => {
            const showError =
              field.state.meta.isBlurred && field.state.meta.errors.length > 0
            return (
              <FormField
                label="Campaign Description"
                htmlFor={field.name}
                helper="Optional. A short note for collaborators."
                error={
                  showError
                    ? firstErrorMessage(field.state.meta.errors)
                    : undefined
                }
              >
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  maxLength={DESCRIPTION_LIMIT}
                  rows={4}
                  aria-invalid={showError}
                />
                <CharacterCounter
                  value={field.state.value}
                  max={DESCRIPTION_LIMIT}
                />
              </FormField>
            )
          }}
        </form.Field>

        <form.Field name="totalBudget">
          {(field) => {
            const raw = field.state.value
            const parsed = Number(raw)
            const hasPreview = raw !== '' && !Number.isNaN(parsed) && parsed > 0
            const showError =
              field.state.meta.isBlurred && field.state.meta.errors.length > 0
            return (
              <div className="space-y-1.5">
                <Label htmlFor={field.name}>
                  Total Budget
                  <span aria-hidden className="text-destructive">
                    {' '}
                    *
                  </span>
                </Label>
                <div className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                  >
                    ₦
                  </span>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    inputMode="decimal"
                    value={raw}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    aria-required
                    aria-invalid={showError}
                    aria-label="Total budget in naira"
                    className="pl-7 text-right tabular-nums"
                    required
                  />
                </div>
                {showError ? (
                  <p className="m-0 text-xs text-destructive">
                    {firstErrorMessage(field.state.meta.errors)}
                  </p>
                ) : hasPreview ? (
                  <p className="m-0 text-right text-[11px] text-muted-foreground tabular-nums">
                    {formatNgn(parsed)}
                  </p>
                ) : null}
              </div>
            )
          }}
        </form.Field>

        <form.Field name="urgency">
          {(field) => {
            const showError =
              field.state.meta.isBlurred && field.state.meta.errors.length > 0
            return (
              <FormField
                label="Urgency"
                htmlFor={field.name}
                required
                error={
                  showError
                    ? firstErrorMessage(field.state.meta.errors)
                    : undefined
                }
              >
                <Select
                  value={field.state.value || undefined}
                  onValueChange={(value) => field.handleChange(value)}
                >
                  <SelectTrigger
                    id={field.name}
                    onBlur={field.handleBlur}
                    aria-required
                    aria-invalid={showError}
                  >
                    <SelectValue placeholder="Choose urgency" />
                  </SelectTrigger>
                  <SelectContent>
                    {URGENCY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            )
          }}
        </form.Field>

        <form.Field name="objective">
          {(field) => {
            const showError =
              field.state.meta.isBlurred && field.state.meta.errors.length > 0
            return (
              <FormField
                label="Objective"
                htmlFor={field.name}
                required
                error={
                  showError
                    ? firstErrorMessage(field.state.meta.errors)
                    : undefined
                }
              >
                <Select
                  value={field.state.value || undefined}
                  onValueChange={(value) => field.handleChange(value)}
                >
                  <SelectTrigger
                    id={field.name}
                    onBlur={field.handleBlur}
                    aria-required
                    aria-invalid={showError}
                  >
                    <SelectValue placeholder="Choose objective" />
                  </SelectTrigger>
                  <SelectContent>
                    {OBJECTIVE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            )
          }}
        </form.Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="cycle1Budget">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <div className="space-y-1.5">
                  <Label htmlFor={field.name}>
                    Cycle 1 Budget
                    <span aria-hidden className="text-destructive">
                      {' '}
                      *
                    </span>
                  </Label>
                  <div className="relative">
                    <span
                      aria-hidden
                      className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                    >
                      ₦
                    </span>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      inputMode="decimal"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      aria-label="Cycle 1 budget in naira"
                      className="pl-7 text-right tabular-nums"
                      required
                    />
                  </div>
                  {showError && (
                    <p className="m-0 text-xs text-destructive">
                      {firstErrorMessage(field.state.meta.errors)}
                    </p>
                  )}
                </div>
              )
            }}
          </form.Field>

          <form.Field name="cycle1Length">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Cycle 1 Length (days)"
                  htmlFor={field.name}
                  required
                  helper="5 to 10 days"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                >
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    inputMode="numeric"
                    min={5}
                    max={10}
                    step={1}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    aria-required
                    aria-invalid={showError}
                    className="tabular-nums"
                    required
                  />
                </FormField>
              )
            }}
          </form.Field>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
          <Button asChild variant="outline">
            <Link to={backHref}>Back</Link>
          </Button>
          <Button type="button" onClick={handleFreePass}>
            Next
          </Button>
        </div>
      </form>
    </div>
  )
}

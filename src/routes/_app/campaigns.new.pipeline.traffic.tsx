import { useMemo, useRef, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ImagePlus, Plus, X } from 'lucide-react'
import { z } from 'zod'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { cn, formatNgn } from '#/lib/utils'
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

const LANDING_DESCRIPTION_LIMIT = 500

const RELATIONSHIP_OPTIONS = [
  {
    value: 'sequential',
    label: 'Sequential — prospect passes through both in order',
  },
  {
    value: 'audience_split',
    label: 'Audience split — each destination targets a different audience',
  },
  {
    value: 'prospect_choice',
    label: 'Prospect choice — prospect picks whichever resonates',
  },
] as const

type Relationship = (typeof RELATIONSHIP_OPTIONS)[number]['value']

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
  // Forwarded from step 3 so step 7 can compute the 25% tier cap.
  cycle1Budget: z.string().optional(),
  // Forwarded from step 4 so the next step (restrictions) can seed its
  // location spend-caps list.
  campuses: z.string().optional(),
  states: z.string().optional(),
  zones: z.string().optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/pipeline/traffic')({
  validateSearch: searchSchema,
  component: TrafficPipelineStep,
})

interface DestinationDraft {
  label: string
  url: string
  anchorCost: string
  costVariance: string
}

function emptyDestination(): DestinationDraft {
  return { label: '', url: '', anchorCost: '', costVariance: '' }
}

// Field-level validators. We run these on blur (urls/numbers) and on
// change (touched-after-blur) so the user sees inline feedback without
// being yelled at while typing.
function validateUrl(value: string): string | undefined {
  if (!value.trim()) return 'Destination URL is required'
  try {
    const parsed = new URL(value)
    if (!/^https?:$/.test(parsed.protocol)) {
      return 'URL must start with http:// or https://'
    }
    return undefined
  } catch {
    return 'Enter a valid URL (including http:// or https://)'
  }
}

function validateAnchorCost(value: string): string | undefined {
  if (!value.trim()) return 'Anchor cost is required'
  const parsed = Number(value)
  if (Number.isNaN(parsed)) return 'Enter a valid amount'
  if (parsed <= 0) return 'Anchor cost must be greater than 0'
  return undefined
}

function validateVariance(value: string): string | undefined {
  if (!value.trim()) return 'Cost variance is required'
  const parsed = Number(value)
  if (Number.isNaN(parsed)) return 'Enter a valid amount'
  if (parsed < 0) return 'Cost variance cannot be negative'
  return undefined
}

function validateLabel(value: string): string | undefined {
  if (!value.trim()) return 'Destination label is required'
  return undefined
}

function destinationIsValid(d: DestinationDraft): boolean {
  return (
    !validateLabel(d.label) &&
    !validateUrl(d.url) &&
    !validateAnchorCost(d.anchorCost) &&
    !validateVariance(d.costVariance)
  )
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
        Configuring traffic pipeline for{' '}
        <span className="font-semibold text-foreground">{name}</span>
      </p>
    </div>
  )
}

interface DestinationCardProps {
  index: number
  value: DestinationDraft
  blurred: Partial<Record<keyof DestinationDraft, boolean>>
  onChange: (patch: Partial<DestinationDraft>) => void
  onBlur: (field: keyof DestinationDraft) => void
  onRemove?: () => void
}

function DestinationCard({
  index,
  value,
  blurred,
  onChange,
  onBlur,
  onRemove,
}: DestinationCardProps) {
  const anchor = Number(value.anchorCost)
  const variance = Number(value.costVariance)
  const hardCapValid =
    !Number.isNaN(anchor) &&
    !Number.isNaN(variance) &&
    value.anchorCost.trim() !== '' &&
    value.costVariance.trim() !== '' &&
    anchor > 0 &&
    variance >= 0

  const labelErr = blurred.label ? validateLabel(value.label) : undefined
  const urlErr = blurred.url ? validateUrl(value.url) : undefined
  const anchorErr = blurred.anchorCost
    ? validateAnchorCost(value.anchorCost)
    : undefined
  const varianceErr = blurred.costVariance
    ? validateVariance(value.costVariance)
    : undefined

  const heading = index === 0 ? 'Destination 1' : 'Destination 2'

  return (
    <div className="relative rounded-lg border border-border bg-card p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="heading-md m-0">{heading}</h3>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove destination"
            className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-destructive"
          >
            <X aria-hidden className="size-3.5" />
            Remove
          </button>
        )}
      </div>

      <div className="space-y-4">
        <FormField
          label="Destination Label"
          htmlFor={`dest-${index}-label`}
          required
          error={labelErr}
        >
          <Input
            id={`dest-${index}-label`}
            type="text"
            placeholder="e.g. Download App"
            value={value.label}
            onChange={(e) => onChange({ label: e.target.value })}
            onBlur={() => onBlur('label')}
            aria-invalid={Boolean(labelErr)}
            aria-required
          />
        </FormField>

        <FormField
          label="Destination URL"
          htmlFor={`dest-${index}-url`}
          required
          error={urlErr}
        >
          <Input
            id={`dest-${index}-url`}
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="https://example.com"
            value={value.url}
            onChange={(e) => onChange({ url: e.target.value })}
            onBlur={() => onBlur('url')}
            aria-invalid={Boolean(urlErr)}
            aria-required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`dest-${index}-anchor`}>
              Anchor Cost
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
                id={`dest-${index}-anchor`}
                type="text"
                inputMode="decimal"
                value={value.anchorCost}
                onChange={(e) => onChange({ anchorCost: e.target.value })}
                onBlur={() => onBlur('anchorCost')}
                aria-invalid={Boolean(anchorErr)}
                aria-required
                aria-label="Anchor cost in naira"
                className="pl-7 text-right tabular-nums"
              />
            </div>
            <p className="body-sm m-0">Ideal cost per conversion.</p>
            {anchorErr && (
              <p className="m-0 text-xs text-destructive">{anchorErr}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`dest-${index}-variance`}>
              Cost Variance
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
                id={`dest-${index}-variance`}
                type="text"
                inputMode="decimal"
                value={value.costVariance}
                onChange={(e) => onChange({ costVariance: e.target.value })}
                onBlur={() => onBlur('costVariance')}
                aria-invalid={Boolean(varianceErr)}
                aria-required
                aria-label="Cost variance in naira"
                className="pl-7 text-right tabular-nums"
              />
            </div>
            <p className="body-sm m-0">Tolerance above the anchor.</p>
            {varianceErr && (
              <p className="m-0 text-xs text-destructive">{varianceErr}</p>
            )}
          </div>
        </div>

        <p
          className={cn(
            'body-sm m-0 tabular-nums',
            hardCapValid ? 'text-foreground' : '',
          )}
        >
          {hardCapValid ? (
            <>
              Hard cap = {formatNgn(anchor)} + {formatNgn(variance)} ={' '}
              <span className="font-semibold">
                {formatNgn(anchor + variance)}
              </span>
            </>
          ) : (
            <>
              Hard cap = ₦{value.anchorCost || '0'} + ₦
              {value.costVariance || '0'} = ₦—
            </>
          )}
        </p>
      </div>
    </div>
  )
}

function BannerUpload({
  file,
  onChange,
}: {
  file: File | null
  onChange: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  )

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const next = files[0]
    if (next.type.startsWith('image/')) {
      onChange(next)
    }
  }

  if (file && previewUrl) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
        <img
          src={previewUrl}
          alt="Banner preview"
          className="size-16 shrink-0 rounded-md object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-sm font-medium">{file.name}</p>
          <p className="body-sm m-0">
            {(file.size / 1024).toFixed(1)} KB · {file.type || 'image'}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange(null)}
        >
          Remove
        </Button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDragActive(true)
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragActive(false)
        handleFiles(e.dataTransfer.files)
      }}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        dragActive
          ? 'border-primary bg-(--selectable-hover-bg)'
          : 'border-border bg-(--surface-muted) hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
      )}
    >
      <ImagePlus aria-hidden className="size-6 text-muted-foreground" />
      <p className="m-0 text-sm font-medium">
        Drop a banner image here or click to browse
      </p>
      <p className="body-sm m-0">PNG, JPG, or GIF.</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </button>
  )
}

function TrafficPipelineStep() {
  const search = Route.useSearch()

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

  const [destinations, setDestinations] = useState<DestinationDraft[]>([
    emptyDestination(),
  ])
  // Per-destination blur tracking. Each entry mirrors the destination
  // index. We only show inline errors after the user blurs a field.
  const [blurred, setBlurred] = useState<
    Array<Partial<Record<keyof DestinationDraft, boolean>>>
  >([{}])
  const [relationship, setRelationship] = useState<Relationship | ''>('')
  const [landingDescription, setLandingDescription] = useState('')
  const [bannerFile, setBannerFile] = useState<File | null>(null)

  const patchDestination = (
    index: number,
    patch: Partial<DestinationDraft>,
  ) => {
    setDestinations((prev) =>
      prev.map((d, i) => (i === index ? { ...d, ...patch } : d)),
    )
  }

  const markBlurred = (index: number, field: keyof DestinationDraft) => {
    setBlurred((prev) =>
      prev.map((b, i) => (i === index ? { ...b, [field]: true } : b)),
    )
  }

  const addSecondDestination = () => {
    setDestinations((prev) => [...prev, emptyDestination()])
    setBlurred((prev) => [...prev, {}])
  }

  const removeSecondDestination = () => {
    setDestinations((prev) => prev.slice(0, 1))
    setBlurred((prev) => prev.slice(0, 1))
    setRelationship('')
  }

  const firstFilled = useMemo(
    () => destinationIsValid(destinations[0]),
    [destinations],
  )

  const canShowAddSecond = destinations.length === 1 && firstFilled
  const hasSecondDestination = destinations.length === 2

  const navigate = useNavigate()
  const handleNext = () => {
    // Feedback build: clicking Next is a free pass — no gate.
    navigate({
      to: ROUTES.campaignsNewRestrictions,
      search: {
        ...backSearch,
        pipeline: 'traffic',
      },
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={3} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Configure Traffic Pipeline</h1>
      </div>

      {brand && (
        <div className="mt-6">
          <SelectedBrandBanner shortcode={brand.shortcode} name={brand.name} />
        </div>
      )}

      <section className="mt-8 space-y-4">
        <div className="space-y-1">
          <h2 className="heading-lg m-0">Destination Setup</h2>
          <p className="body-md m-0 text-muted-foreground">
            Configure where advocates will send prospects. You can add up to 2
            destinations.
          </p>
        </div>

        <DestinationCard
          index={0}
          value={destinations[0]}
          blurred={blurred[0] ?? {}}
          onChange={(patch) => patchDestination(0, patch)}
          onBlur={(f) => markBlurred(0, f)}
        />

        {canShowAddSecond && (
          <button
            type="button"
            onClick={addSecondDestination}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <Plus aria-hidden className="size-4" />
            Add second destination
          </button>
        )}

        {hasSecondDestination && (
          <>
            <DestinationCard
              index={1}
              value={destinations[1]}
              blurred={blurred[1] ?? {}}
              onChange={(patch) => patchDestination(1, patch)}
              onBlur={(f) => markBlurred(1, f)}
              onRemove={removeSecondDestination}
            />

            <FormField
              label="How do these destinations relate?"
              htmlFor="destination-relationship"
              required
            >
              <Select
                value={relationship || undefined}
                onValueChange={(value) =>
                  setRelationship(value as Relationship)
                }
              >
                <SelectTrigger id="destination-relationship" aria-required>
                  <SelectValue placeholder="Choose a relationship" />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONSHIP_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </>
        )}
      </section>

      <section className="mt-10 space-y-4">
        <div className="space-y-1">
          <h2 className="heading-lg m-0">Campaign Landing Page</h2>
          <p className="body-md m-0 text-muted-foreground">
            When prospects click your campaign link, they&apos;ll land on this
            page before continuing to the destination.
          </p>
        </div>

        <FormField
          label="Description"
          htmlFor="landing-description"
          helper="Optional. Describes the offer on the landing page."
        >
          <Textarea
            id="landing-description"
            rows={4}
            maxLength={LANDING_DESCRIPTION_LIMIT}
            value={landingDescription}
            onChange={(e) => setLandingDescription(e.target.value)}
          />
          <CharacterCounter
            value={landingDescription}
            max={LANDING_DESCRIPTION_LIMIT}
          />
        </FormField>

        <div className="space-y-1.5">
          <Label>Banner image</Label>
          <BannerUpload file={bannerFile} onChange={setBannerFile} />
        </div>

        <p className="body-sm m-0 italic">
          The landing page is automatically generated. The tagline &ldquo;
          {'{Advocate first name}'} recommended you for this offer&rdquo;
          appears on each advocate&apos;s link.
        </p>
      </section>

      <div className="mt-10 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="outline">
          <Link to={ROUTES.campaignsNewPipeline} search={backSearch}>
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

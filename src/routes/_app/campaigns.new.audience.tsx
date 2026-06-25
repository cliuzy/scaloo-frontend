import { useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Check, ChevronDown, X } from 'lucide-react'
import { z } from 'zod'

import { AUDIENCE_TYPES } from '#/constants/AUDIENCE_TYPES'
import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { GEO_ZONES, GEO_ZONE_LABELS } from '#/constants/GEO_ZONES'
import type { GeoZone } from '#/constants/GEO_ZONES'
import { NIGERIAN_STATES, STATE_TO_ZONE } from '#/constants/NIGERIAN_STATES'
import { ROUTES } from '#/constants/ROUTES'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import Stepper from '#/components/forms/stepper'
import { MOCK_BRANDS } from '#/data/brands'
import { MOCK_CAMPUSES } from '#/data/campuses'

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
  // Forwarded from step 3 so the talent step can compute the 25% tier cap.
  cycle1Budget: z.string().optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/audience')({
  validateSearch: searchSchema,
  component: AudienceStep,
})

interface Option {
  value: string
  label: string
}

type ChipSource = 'manual' | 'auto'

interface ChipItem {
  value: string
  label: string
  source: ChipSource
}

function Chip({
  label,
  source,
  onRemove,
}: {
  label: string
  source: ChipSource
  onRemove: () => void
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
        source === 'manual'
          ? 'border-(--chip-manual-border) bg-(--chip-manual-bg) text-(--chip-manual-text)'
          : 'border-(--chip-auto-border) bg-(--chip-auto-bg) text-(--chip-auto-text)',
      )}
    >
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
      >
        <X aria-hidden className="size-3" />
      </button>
    </span>
  )
}

function ChipList({
  items,
  onRemove,
  emptyHint,
}: {
  items: ReadonlyArray<ChipItem>
  onRemove: (value: string) => void
  emptyHint?: string
}) {
  if (items.length === 0) {
    return emptyHint ? <p className="body-sm m-0 italic">{emptyHint}</p> : null
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Chip
          key={`${item.value}-${item.source}`}
          label={item.label}
          source={item.source}
          onRemove={() => onRemove(item.value)}
        />
      ))}
    </div>
  )
}

function MultiSelectPicker({
  options,
  selectedValues,
  onAdd,
  placeholder,
  searchable = false,
}: {
  options: ReadonlyArray<Option>
  selectedValues: ReadonlyArray<string>
  onAdd: (value: string) => void
  placeholder: string
  searchable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return options.filter(
      (o) =>
        !selectedValues.includes(o.value) &&
        (q === '' || o.label.toLowerCase().includes(q)),
    )
  }, [options, selectedValues, query])

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery('')
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none',
            'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
            'text-muted-foreground',
          )}
        >
          <span className="truncate">{placeholder}</span>
          <ChevronDown aria-hidden className="size-4 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) max-w-none p-0"
      >
        {searchable && (
          <div className="border-b border-border p-2">
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search…"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Filter options"
            />
          </div>
        )}
        <div className="max-h-64 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <p className="body-sm m-0 px-3 py-4 text-center">
              {query ? 'No matches.' : 'No more options.'}
            </p>
          ) : (
            filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onAdd(option.value)
                  setQuery('')
                }}
                className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
              >
                {option.label}
                <Check
                  aria-hidden
                  className="size-4 opacity-0 transition-opacity"
                />
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function Section({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && (
          <span aria-hidden className="text-destructive">
            {' '}
            *
          </span>
        )}
      </Label>
      {children}
    </div>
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
        Configuring audience for{' '}
        <span className="font-semibold text-foreground">{name}</span>
      </p>
    </div>
  )
}

function AudienceStep() {
  const search = Route.useSearch()

  const campusOptions = useMemo<ReadonlyArray<Option>>(
    () =>
      MOCK_CAMPUSES.map((c) => ({
        value: c.id,
        label: `${c.name} — ${c.state}`,
      })),
    [],
  )
  const campusById = useMemo(
    () => new Map(MOCK_CAMPUSES.map((c) => [c.id, c])),
    [],
  )

  const stateOptions = useMemo<ReadonlyArray<Option>>(
    () => NIGERIAN_STATES.map((s) => ({ value: s.value, label: s.value })),
    [],
  )
  const audienceOptions = useMemo<ReadonlyArray<Option>>(
    () => AUDIENCE_TYPES.map((a) => ({ value: a.value, label: a.label })),
    [],
  )
  const zoneOptions = useMemo<ReadonlyArray<Option>>(
    () => GEO_ZONES.map((zone) => ({ value: zone.value, label: zone.label })),
    [],
  )

  const [audienceValues, setAudienceValues] = useState<string[]>([])
  const [campusValues, setCampusValues] = useState<string[]>([])
  const [stateManual, setStateManual] = useState<string[]>([])
  const [zoneManual, setZoneManual] = useState<string[]>([])

  // Derived: states displayed = manual ∪ campus-auto. Source: manual if in
  // stateManual, else auto.
  const stateChips = useMemo<ChipItem[]>(() => {
    const campusStates = campusValues
      .map((id) => campusById.get(id)?.state)
      .filter((v): v is string => Boolean(v))
    const all = Array.from(new Set([...stateManual, ...campusStates]))
    return all.map((value) => ({
      value,
      label: value,
      source: stateManual.includes(value) ? 'manual' : 'auto',
    }))
  }, [stateManual, campusValues, campusById])

  // Derived: zones displayed = manual ∪ (zones from chip states) ∪ (zones
  // from selected campuses). Source: manual if in zoneManual, else auto.
  const zoneChips = useMemo<ChipItem[]>(() => {
    const derivedFromStates = stateChips
      .map((s) => STATE_TO_ZONE[s.value])
      .filter((zone): zone is GeoZone => Boolean(zone))
    const fromCampuses = campusValues
      .map((id) => campusById.get(id)?.zone)
      .filter((zone): zone is GeoZone => Boolean(zone))
    const all = Array.from(
      new Set<GeoZone>([
        ...(zoneManual as GeoZone[]),
        ...derivedFromStates,
        ...fromCampuses,
      ]),
    )
    return all.map((zoneValue) => ({
      value: zoneValue,
      label: GEO_ZONE_LABELS[zoneValue],
      source: zoneManual.includes(zoneValue) ? 'manual' : 'auto',
    }))
  }, [zoneManual, stateChips, campusValues, campusById])

  const audienceChips = useMemo<ChipItem[]>(
    () =>
      audienceValues.map((value) => ({
        value,
        label: AUDIENCE_TYPES.find((a) => a.value === value)?.label ?? value,
        source: 'manual',
      })),
    [audienceValues],
  )

  const campusChips = useMemo<ChipItem[]>(
    () =>
      campusValues.map((id) => {
        const c = campusById.get(id)
        return {
          value: id,
          label: c ? c.name : id,
          source: 'manual',
        }
      }),
    [campusValues, campusById],
  )

  const navigate = Route.useNavigate()
  const handleNext = () => {
    // Feedback build: clicking Next is a free pass — no gate.
    navigate({
      to: ROUTES.campaignsNewPipeline,
      search: {
        brand: search.brand,
        brandName: search.brandName,
        brandShortcode: search.brandShortcode,
        cycle1Budget: search.cycle1Budget,
        // Forward the user's audience picks so later steps (e.g. step 6's
        // location spend caps) can auto-populate from them. Each list is
        // encoded as a csv to keep the URL readable.
        campuses: campusValues.length ? campusValues.join(',') : undefined,
        states: stateChips.length
          ? stateChips.map((s) => s.value).join(',')
          : undefined,
        zones: zoneChips.length
          ? zoneChips.map((zone) => zone.value).join(',')
          : undefined,
      },
    })
  }

  // Brand banner data: resolve from search params (carried from step 3).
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
    }),
    [search],
  )

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={2} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">
          Define target audience &amp; geography
        </h1>
        <p className="body-md m-0 text-muted-foreground">
          These settings control which advocates are eligible to join this
          campaign.
        </p>
      </div>

      {brand && (
        <div className="mt-6">
          <SelectedBrandBanner shortcode={brand.shortcode} name={brand.name} />
        </div>
      )}

      <div className="mt-8 space-y-6">
        <Section label="Target Audience" required>
          <MultiSelectPicker
            options={audienceOptions}
            selectedValues={audienceValues}
            onAdd={(v) => setAudienceValues((prev) => [...prev, v])}
            placeholder="Add audience type"
          />
          <ChipList
            items={audienceChips}
            onRemove={(v) =>
              setAudienceValues((prev) => prev.filter((x) => x !== v))
            }
          />
        </Section>

        <Section label="Campus (optional)">
          <MultiSelectPicker
            options={campusOptions}
            selectedValues={campusValues}
            onAdd={(v) => setCampusValues((prev) => [...prev, v])}
            placeholder="Search and add a campus"
            searchable
          />
          <ChipList
            items={campusChips}
            onRemove={(v) =>
              setCampusValues((prev) => prev.filter((x) => x !== v))
            }
          />
        </Section>

        <Section label="State">
          <MultiSelectPicker
            options={stateOptions}
            selectedValues={stateChips.map((s) => s.value)}
            onAdd={(v) => setStateManual((prev) => [...prev, v])}
            placeholder="Search and add a state"
            searchable
          />
          <ChipList
            items={stateChips}
            onRemove={(v) => {
              // Manual removal: drop from manual list. If still in chip list
              // it means a selected campus is keeping it in — drop that
              // campus too so the visible state list matches user intent.
              setStateManual((prev) => prev.filter((x) => x !== v))
              setCampusValues((prev) =>
                prev.filter((id) => campusById.get(id)?.state !== v),
              )
            }}
          />
        </Section>

        <Section label="Geopolitical Zone">
          <MultiSelectPicker
            options={zoneOptions}
            selectedValues={zoneChips.map((chip) => chip.value)}
            onAdd={(v) => setZoneManual((prev) => [...prev, v])}
            placeholder="Add a geopolitical zone"
          />
          <ChipList
            items={zoneChips}
            onRemove={(v) => {
              // Mirror state removal: drop manual entry + clear any
              // upstream state/campus that contributed this zone.
              setZoneManual((prev) => prev.filter((x) => x !== v))
              setStateManual((prev) =>
                prev.filter((s) => STATE_TO_ZONE[s] !== v),
              )
              setCampusValues((prev) =>
                prev.filter((id) => campusById.get(id)?.zone !== v),
              )
            }}
          />
        </Section>
      </div>

      <p className="body-sm mt-8 m-0">
        At least one audience type and one geographic parameter must be selected
        to continue.
      </p>

      <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="outline">
          <Link to={ROUTES.campaignsNewDetails} search={backSearch}>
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

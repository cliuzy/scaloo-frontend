import { useMemo, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ChevronDown, Plus, X } from 'lucide-react'
import { z } from 'zod'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { GEO_ZONES, GEO_ZONE_LABELS } from '#/constants/GEO_ZONES'
import type { GeoZone } from '#/constants/GEO_ZONES'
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
import { Switch } from '#/components/ui/switch'
import FormField from '#/components/forms/form-field'
import Stepper from '#/components/forms/stepper'
import { MOCK_BRANDS } from '#/data/brands'
import { MOCK_CAMPUSES } from '#/data/campuses'

const searchSchema = z.object({
  brand: z.string().optional(),
  brandName: z.string().optional(),
  brandShortcode: z.string().optional(),
  // Forwarded from step 3 so step 7 can compute the 25% tier cap.
  cycle1Budget: z.string().optional(),
  // Forwarded from step 4 so we can seed the location spend-caps list.
  campuses: z.string().optional(),
  states: z.string().optional(),
  zones: z.string().optional(),
  // Tracks which sub-step of 5 the user came from so Back can route home.
  pipeline: z.enum(['traffic', 'lead']).optional(),
})

export const Route = createFileRoute('/_app/campaigns/new/restrictions')({
  validateSearch: searchSchema,
  component: RestrictionsStep,
})

type LocationKind = 'campus' | 'state' | 'zone'

interface ScopedLocation {
  id: string
  kind: LocationKind
  label: string
}

function csvToList(value: string | undefined): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function buildScopedLocations(search: {
  campuses?: string
  states?: string
  zones?: string
}): ScopedLocation[] {
  const result: ScopedLocation[] = []
  const campusById = new Map(MOCK_CAMPUSES.map((c) => [c.id, c]))
  for (const id of csvToList(search.campuses)) {
    const campus = campusById.get(id)
    if (campus) {
      result.push({
        id: `campus:${id}`,
        kind: 'campus',
        label: `${campus.name} (Campus)`,
      })
    }
  }
  for (const stateName of csvToList(search.states)) {
    result.push({
      id: `state:${stateName}`,
      kind: 'state',
      label: `${stateName} (State)`,
    })
  }
  const validZones = new Set<string>(GEO_ZONES.map((zone) => zone.value))
  for (const zoneCode of csvToList(search.zones)) {
    if (!validZones.has(zoneCode)) continue
    const label = GEO_ZONE_LABELS[zoneCode as GeoZone]
    result.push({
      id: `zone:${zoneCode}`,
      kind: 'zone',
      label: `${label} (Zone)`,
    })
  }
  return result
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
        Setting restrictions for{' '}
        <span className="font-semibold text-foreground">{name}</span>
      </p>
    </div>
  )
}

interface ToggleRowProps {
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (next: boolean) => void
  id: string
}

function ToggleRow({
  label,
  description,
  checked,
  onCheckedChange,
  id,
}: ToggleRowProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-start justify-between gap-4 rounded-md border px-4 py-3 transition-colors',
        checked
          ? 'border-primary bg-(--selectable-selected-bg)'
          : 'border-border bg-card hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
      )}
    >
      <div className="min-w-0">
        <p className="m-0 text-sm font-medium text-foreground">{label}</p>
        {description && <p className="body-sm m-0 mt-0.5">{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  )
}

function RestrictionsStep() {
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

  // Pool of locations the campaign can possibly cap. Derived from step 4's
  // audience selections so the user can't add a location they never opted in
  // to.
  const scopedPool = useMemo(() => buildScopedLocations(search), [search])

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

  const backHref =
    search.pipeline === 'traffic'
      ? ROUTES.campaignsNewPipelineTraffic
      : ROUTES.campaignsNewPipeline

  // Geography eligibility — 3 toggles with mutual-exclusion rules:
  // - turning on "Open to all" disables the other two
  // - turning on either of the first two disables "Open to all"
  const [geoCurrent, setGeoCurrent] = useState(false)
  const [geoAssociated, setGeoAssociated] = useState(false)
  const [geoOpenToAll, setGeoOpenToAll] = useState(false)

  const setCurrent = (next: boolean) => {
    setGeoCurrent(next)
    if (next) setGeoOpenToAll(false)
  }
  const setAssociated = (next: boolean) => {
    setGeoAssociated(next)
    if (next) setGeoOpenToAll(false)
  }
  const setOpenToAll = (next: boolean) => {
    setGeoOpenToAll(next)
    if (next) {
      setGeoCurrent(false)
      setGeoAssociated(false)
    }
  }

  // Category eligibility — exactly one of two.
  const [categoryStudents, setCategoryStudents] = useState(false)
  const [categoryAll, setCategoryAll] = useState(false)
  const setStudents = (next: boolean) => {
    setCategoryStudents(next)
    if (next) setCategoryAll(false)
  }
  const setOpen = (next: boolean) => {
    setCategoryAll(next)
    if (next) setCategoryStudents(false)
  }

  // Spend-caps rows — seeded from the scoped pool. The user can remove rows
  // and re-add them via the + Add location dropdown.
  const [activeLocationIds, setActiveLocationIds] = useState<string[]>(() =>
    scopedPool.map((l) => l.id),
  )
  const [caps, setCaps] = useState<Record<string, string>>({})
  const [addOpen, setAddOpen] = useState(false)

  const activeLocations = useMemo(
    () =>
      activeLocationIds
        .map((id) => scopedPool.find((l) => l.id === id))
        .filter((l): l is ScopedLocation => Boolean(l)),
    [activeLocationIds, scopedPool],
  )
  const availableToAdd = useMemo(
    () => scopedPool.filter((l) => !activeLocationIds.includes(l.id)),
    [scopedPool, activeLocationIds],
  )

  const removeLocation = (id: string) => {
    setActiveLocationIds((prev) => prev.filter((x) => x !== id))
    setCaps((prev) => {
      if (!(id in prev)) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
  }
  const addLocation = (id: string) => {
    setActiveLocationIds((prev) => [...prev, id])
    setAddOpen(false)
  }

  const navigate = useNavigate()
  const handleNext = () => {
    // Feedback build: clicking Next is a free pass — no gate.
    navigate({
      to: ROUTES.campaignsNewTalent,
      search: backSearch,
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={4} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">
          Geography restrictions &amp; spend caps
        </h1>
        <p className="body-md m-0 text-muted-foreground">
          Control which advocates can participate and set spending limits by
          location.
        </p>
      </div>

      {brand && (
        <div className="mt-6">
          <SelectedBrandBanner shortcode={brand.shortcode} name={brand.name} />
        </div>
      )}

      <section className="mt-8 space-y-3">
        <FormField label="Geographic eligibility" required>
          <div className="space-y-2">
            <ToggleRow
              id="geo-current"
              label="Participate if currently in location"
              description="Advocates whose current location matches campaign geography."
              checked={geoCurrent}
              onCheckedChange={setCurrent}
            />
            <ToggleRow
              id="geo-associated"
              label="Participate if associated with location"
              description="Advocates registered to the location."
              checked={geoAssociated}
              onCheckedChange={setAssociated}
            />
            <ToggleRow
              id="geo-open"
              label="Open to all (Nigeria)"
              description="No restriction; activating this deactivates the others."
              checked={geoOpenToAll}
              onCheckedChange={setOpenToAll}
            />
          </div>
        </FormField>
      </section>

      <section className="mt-8 space-y-3">
        <FormField label="Category eligibility" required>
          <div className="space-y-2">
            <ToggleRow
              id="cat-students"
              label="Current students only"
              checked={categoryStudents}
              onCheckedChange={setStudents}
            />
            <ToggleRow
              id="cat-open"
              label="Open to all"
              checked={categoryAll}
              onCheckedChange={setOpen}
            />
          </div>
        </FormField>
      </section>

      <section className="mt-10 space-y-3">
        <div className="space-y-1">
          <h2 className="heading-lg m-0">Location spend caps</h2>
          <p className="body-md m-0 text-muted-foreground">
            Set a maximum total budget per location. Leave blank for no cap.
          </p>
        </div>

        {activeLocations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-(--surface-muted) px-4 py-6 text-center">
            <p className="body-sm m-0">
              No locations on the list yet.{' '}
              {scopedPool.length === 0
                ? 'Go back to the audience step to select campuses, states, or zones.'
                : 'Use “Add location” below to put one back on the list.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeLocations.map((loc) => {
              const cap = caps[loc.id] ?? ''
              const hasCap = cap.trim() !== ''
              return (
                <div
                  key={loc.id}
                  className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-card px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-sm font-medium">
                      {loc.label}
                    </p>
                    {!hasCap && (
                      <p className="m-0 mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <span
                          aria-hidden
                          className="inline-block size-2 rounded-full bg-(--status-pending-text)"
                        />
                        No cap set
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`cap-${loc.id}`} className="sr-only">
                      Spend cap for {loc.label} in naira
                    </Label>
                    <div className="relative">
                      <span
                        aria-hidden
                        className="absolute top-1/2 left-2 -translate-y-1/2 text-xs text-muted-foreground"
                      >
                        ₦
                      </span>
                      <Input
                        id={`cap-${loc.id}`}
                        type="text"
                        inputMode="decimal"
                        placeholder="Spend cap"
                        value={cap}
                        onChange={(e) =>
                          setCaps((prev) => ({
                            ...prev,
                            [loc.id]: e.target.value,
                          }))
                        }
                        className="w-36 pl-6 text-right tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLocation(loc.id)}
                      aria-label={`Remove ${loc.label}`}
                      className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-(--surface-muted) hover:text-destructive"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <Popover open={addOpen} onOpenChange={setAddOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={availableToAdd.length === 0}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              <Plus aria-hidden className="size-4" />
              Add location
              <ChevronDown aria-hidden className="size-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-0">
            <div className="max-h-64 overflow-y-auto p-1">
              {availableToAdd.length === 0 ? (
                <p className="body-sm m-0 px-3 py-4 text-center">
                  No more in-scope locations.
                </p>
              ) : (
                availableToAdd.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => addLocation(loc.id)}
                    className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                  >
                    {loc.label}
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </section>

      <p className="body-sm mt-8 m-0 italic">
        These restrictions are inherited by all subsequent cycles. You can
        override them per cycle in Campaign Settings.
      </p>

      <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="outline">
          <Link to={backHref} search={backSearch}>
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

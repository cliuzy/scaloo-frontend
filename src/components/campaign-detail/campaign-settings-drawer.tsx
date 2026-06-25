import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import type { Campaign } from '#/data/campaigns'
import { destinationsForCampaign } from '#/data/campaign-destinations'
import { useAuth } from '#/hooks/useAuth'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'
import { Switch } from '#/components/ui/switch'

// ─── shared types & helpers ────────────────────────────────────────────────

type ApplyFrom = 'now' | 'next_cycle'
type SectionId =
  | 'conversion'
  | 'lead_validity'
  | 'geography'
  | 'cycle_ending'
  | 'report'
  | 'budget'

type FallbackCondition = 'cycle_end' | 'daily' | 'after_n_days'
type LeadValidityScope = 'universal' | 'decision'
type GeoEligibility = 'currently_in' | 'associated' | 'open_to_all' | null
type CategoryEligibility = 'students' | 'open' | null
type CycleEndingMode = 'auto' | 'manual'

interface DestinationCostDraft {
  id: string
  label: string
  anchorCost: string
  costVariance: string
}

interface KpbBonusDraft {
  id: string
  label: string
  amount: string
}

interface LocationCapDraft {
  id: string
  label: string
  amount: string
}

interface SettingsDraft {
  // section 1 — Traffic only
  fallbackEnabled: boolean
  fallbackCondition: FallbackCondition
  fallbackNDays: string
  destinationCosts: DestinationCostDraft[]
  // section 2 — Lead only
  leadValidityScope: LeadValidityScope
  kpbBonuses: KpbBonusDraft[]
  leadCompBudgetEnabled: boolean
  carvedPool: string
  // section 3
  geoEligibility: GeoEligibility
  categoryEligibility: CategoryEligibility
  locationCaps: LocationCapDraft[]
  // section 4
  cycleEndingMode: CycleEndingMode
  // section 5
  reportTemplate: string
  // section 6
  cycleSpendCap: string
  allocationThreshold: string
  // per-section apply timing
  applyFrom: Record<SectionId, ApplyFrom>
}

interface AuditEntry {
  setting: string
  from: string
  to: string
  by: string
  timestampIso: string
  applyFrom: ApplyFrom
}

// ─── seed / initial state ──────────────────────────────────────────────────

const KPB_BONUS_SEED: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'kpb-1', label: 'Phone verified' },
  { id: 'kpb-2', label: 'Email confirmed' },
  { id: 'kpb-3', label: 'KYC tier upgraded' },
] as const

const LOCATION_SEED: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'state:Lagos', label: 'Lagos (State)' },
  { id: 'zone:SW', label: 'SW — South West (Zone)' },
  { id: 'campus:c-unilag', label: 'UNILAG (Campus)' },
]

const ADDITIONAL_LOCATIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'state:Oyo', label: 'Oyo (State)' },
  { id: 'state:Rivers', label: 'Rivers (State)' },
  { id: 'zone:SE', label: 'SE — South East (Zone)' },
  { id: 'campus:c-ui', label: 'University of Ibadan (Campus)' },
]

function buildInitialDraft(campaign: Campaign): SettingsDraft {
  const destinations = destinationsForCampaign(campaign.id)
  return {
    fallbackEnabled: false,
    fallbackCondition: 'cycle_end',
    fallbackNDays: '3',
    destinationCosts: destinations.map((d) => ({
      id: d.id,
      label: d.label,
      anchorCost: '950',
      costVariance: '350',
    })),
    leadValidityScope: 'universal',
    kpbBonuses: KPB_BONUS_SEED.map((b) => ({ ...b, amount: '1500' })),
    leadCompBudgetEnabled: true,
    carvedPool: '',
    geoEligibility: 'currently_in',
    categoryEligibility: 'students',
    locationCaps: LOCATION_SEED.map((l) => ({ ...l, amount: '' })),
    cycleEndingMode: 'auto',
    reportTemplate: 'Standard Performance Report',
    cycleSpendCap: '',
    allocationThreshold: '3',
    applyFrom: {
      conversion: 'now',
      lead_validity: 'now',
      geography: 'now',
      cycle_ending: 'next_cycle',
      report: 'next_cycle',
      budget: 'now',
    },
  }
}

const SEED_AUDIT: ReadonlyArray<AuditEntry> = [
  {
    setting: 'Cycle Spend Cap',
    from: 'No cap',
    to: '₦4,000,000',
    by: 'Bola Okeke',
    timestampIso: '2026-05-21T09:22:00.000Z',
    applyFrom: 'now',
  },
  {
    setting: 'Geographic eligibility',
    from: 'Currently in location',
    to: 'Open to all (Nigeria)',
    by: 'Scaloo Talent',
    timestampIso: '2026-05-19T16:48:00.000Z',
    applyFrom: 'next_cycle',
  },
  {
    setting: 'Fallback Conversion Rule',
    from: 'Off',
    to: 'On · Daily',
    by: 'Bola Okeke',
    timestampIso: '2026-05-12T11:05:00.000Z',
    applyFrom: 'now',
  },
]

// Map each SectionId to the draft fields it owns + a human-readable label.
// Used by handleSave to attribute audit entries to their owning section.
const SECTION_META: ReadonlyArray<{
  id: SectionId
  label: string
  fields: ReadonlyArray<keyof SettingsDraft>
}> = [
  {
    id: 'conversion',
    label: 'Conversion Settings',
    fields: [
      'fallbackEnabled',
      'fallbackCondition',
      'fallbackNDays',
      'destinationCosts',
    ],
  },
  {
    id: 'lead_validity',
    label: 'Lead Validity',
    fields: [
      'leadValidityScope',
      'kpbBonuses',
      'leadCompBudgetEnabled',
      'carvedPool',
    ],
  },
  {
    id: 'geography',
    label: 'Geography & Spend',
    fields: ['geoEligibility', 'categoryEligibility', 'locationCaps'],
  },
  {
    id: 'cycle_ending',
    label: 'Cycle Ending',
    fields: ['cycleEndingMode'],
  },
  {
    id: 'report',
    label: 'Report',
    fields: ['reportTemplate'],
  },
  {
    id: 'budget',
    label: 'Budget Allocation',
    fields: ['cycleSpendCap', 'allocationThreshold'],
  },
]

// ─── presentational helpers ────────────────────────────────────────────────

function NairaInput({
  id,
  value,
  onChange,
  placeholder,
  className,
  ariaLabel,
}: {
  id?: string
  value: string
  onChange: (next: string) => void
  placeholder?: string
  className?: string
  ariaLabel?: string
}) {
  return (
    <div className={cn('relative', className)}>
      <span
        aria-hidden
        className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
      >
        ₦
      </span>
      <Input
        id={id}
        type="text"
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="pl-7 text-right tabular-nums"
      />
    </div>
  )
}

function SectionShell({
  title,
  description,
  badge,
  applyFrom,
  onApplyFromChange,
  children,
}: {
  title: string
  description?: string
  badge?: React.ReactNode
  applyFrom: ApplyFrom
  onApplyFromChange: (next: ApplyFrom) => void
  children: React.ReactNode
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="heading-md m-0">{title}</h3>
            {badge}
          </div>
          {description && <p className="body-sm m-0 mt-0.5">{description}</p>}
        </div>
        <ApplyFromRadio value={applyFrom} onChange={onApplyFromChange} />
      </header>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  )
}

function ApplyFromRadio({
  value,
  onChange,
}: {
  value: ApplyFrom
  onChange: (next: ApplyFrom) => void
}) {
  const options: ReadonlyArray<{ value: ApplyFrom; label: string }> = [
    { value: 'now', label: 'Immediately' },
    { value: 'next_cycle', label: 'Next Cycle' },
  ]
  return (
    <div
      role="radiogroup"
      aria-label="Apply from"
      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-(--surface-muted) p-0.5"
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.value === 'now' && <Clock aria-hidden className="size-3" />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function AmberWarning({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 flex items-start gap-2 rounded-md border border-(--status-pending-border) bg-(--status-pending-bg) px-3 py-2 text-sm text-(--status-pending-text)">
      <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}

// ─── audit trail ───────────────────────────────────────────────────────────

function formatAuditTimestamp(iso: string): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

function AuditTrail({ log }: { log: ReadonlyArray<AuditEntry> }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <ChevronRight
            aria-hidden
            className={cn(
              'size-4 text-muted-foreground transition-transform',
              open && 'rotate-90',
            )}
          />
          <span className="text-sm font-semibold text-foreground">
            Change History
          </span>
          <span className="inline-flex items-center rounded-full border border-border bg-(--surface-muted) px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
            {log.length}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">Read-only</span>
      </button>
      {open && (
        <div className="max-h-72 overflow-y-auto border-t border-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-muted text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="border-b border-border px-3 py-2 font-semibold">
                  Setting
                </th>
                <th className="border-b border-border px-3 py-2 font-semibold">
                  Change
                </th>
                <th className="border-b border-border px-3 py-2 font-semibold">
                  By
                </th>
                <th className="border-b border-border px-3 py-2 font-semibold">
                  When
                </th>
                <th className="border-b border-border px-3 py-2 font-semibold">
                  Apply From
                </th>
              </tr>
            </thead>
            <tbody>
              {log.map((entry, idx) => (
                <tr
                  key={`${entry.timestampIso}-${idx}`}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-3 py-2 text-[13px] font-medium">
                    {entry.setting}
                  </td>
                  <td className="px-3 py-2 text-[13px]">
                    <span className="text-muted-foreground">{entry.from}</span>{' '}
                    →{' '}
                    <span className="font-medium text-foreground">
                      {entry.to}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[13px]">{entry.by}</td>
                  <td className="px-3 py-2 text-[12px] tabular-nums text-muted-foreground">
                    {formatAuditTimestamp(entry.timestampIso)}
                  </td>
                  <td className="px-3 py-2 text-[12px]">
                    {entry.applyFrom === 'now' ? 'Immediately' : 'Next Cycle'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

// ─── section 1 — Conversion (Traffic) ──────────────────────────────────────

function ConversionSection({
  draft,
  setDraft,
  baseline,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
  baseline: SettingsDraft
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  const toggledFromBaseline = draft.fallbackEnabled !== baseline.fallbackEnabled
  return (
    <SectionShell
      title="Conversion Settings"
      description="How traffic conversions roll up when destination data is incomplete."
      applyFrom={draft.applyFrom.conversion}
      onApplyFromChange={(next) =>
        update({
          applyFrom: { ...draft.applyFrom, conversion: next },
        })
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-(--surface-muted) px-3 py-2">
        <div>
          <p className="m-0 text-sm font-medium text-foreground">
            Fallback Conversion Rule
          </p>
          <p className="body-sm m-0">
            Applies a fallback to days without confirmed destination data.
          </p>
        </div>
        <Switch
          checked={draft.fallbackEnabled}
          onCheckedChange={(checked) => update({ fallbackEnabled: checked })}
        />
      </div>

      {draft.fallbackEnabled && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fallback-condition">Condition</Label>
              <Select
                value={draft.fallbackCondition}
                onValueChange={(next) =>
                  update({ fallbackCondition: next as FallbackCondition })
                }
              >
                <SelectTrigger id="fallback-condition">
                  <SelectValue placeholder="Choose" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cycle_end">On cycle end</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="after_n_days">After N days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {draft.fallbackCondition === 'after_n_days' && (
              <div className="space-y-1.5">
                <Label htmlFor="fallback-n">After how many days?</Label>
                <Input
                  id="fallback-n"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10}
                  value={draft.fallbackNDays}
                  onChange={(e) => update({ fallbackNDays: e.target.value })}
                  className="tabular-nums"
                />
              </div>
            )}
          </div>
          {toggledFromBaseline && (
            <AmberWarning>
              Already-recorded conversions won&apos;t be affected.
            </AmberWarning>
          )}
        </>
      )}

      <div className="rounded-md border border-border bg-card">
        <div className="border-b border-border px-3 py-2">
          <p className="m-0 text-sm font-semibold text-foreground">
            Cost Parameters per Destination
          </p>
        </div>
        {draft.destinationCosts.length === 0 ? (
          <p className="body-sm m-0 px-3 py-3 text-center">
            No destinations configured for this campaign.
          </p>
        ) : (
          <ul className="m-0 divide-y divide-border p-0">
            {draft.destinationCosts.map((dest, idx) => (
              <li
                key={dest.id}
                className="grid gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,140px)_minmax(0,140px)] sm:items-center"
              >
                <p className="m-0 text-sm font-medium text-foreground">
                  {dest.label || `Destination ${idx + 1}`}
                </p>
                <NairaInput
                  ariaLabel={`Anchor cost for ${dest.label}`}
                  value={dest.anchorCost}
                  onChange={(next) =>
                    update({
                      destinationCosts: draft.destinationCosts.map((d) =>
                        d.id === dest.id ? { ...d, anchorCost: next } : d,
                      ),
                    })
                  }
                />
                <NairaInput
                  ariaLabel={`Cost variance for ${dest.label}`}
                  value={dest.costVariance}
                  onChange={(next) =>
                    update({
                      destinationCosts: draft.destinationCosts.map((d) =>
                        d.id === dest.id ? { ...d, costVariance: next } : d,
                      ),
                    })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionShell>
  )
}

// ─── section 2 — Lead Validity (Lead) ──────────────────────────────────────

function LeadValiditySection({
  draft,
  setDraft,
  baseline,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
  baseline: SettingsDraft
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  const scopeChanged = draft.leadValidityScope !== baseline.leadValidityScope
  return (
    <SectionShell
      title="Lead Validity"
      description="Controls how leads are classified and what bonuses pay out."
      applyFrom={draft.applyFrom.lead_validity}
      onApplyFromChange={(next) =>
        update({
          applyFrom: { ...draft.applyFrom, lead_validity: next },
        })
      }
    >
      <div className="space-y-2">
        <Label>Lead Validity Scope</Label>
        <div
          role="radiogroup"
          className="inline-flex rounded-md border border-border bg-(--surface-muted) p-0.5"
        >
          {(
            [
              { value: 'universal', label: 'Universal' },
              { value: 'decision', label: 'Decision-based' },
            ] as const
          ).map((opt) => {
            const isActive = draft.leadValidityScope === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => update({ leadValidityScope: opt.value })}
                className={cn(
                  'rounded-sm px-3 py-1 text-[12px] font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
        {scopeChanged && (
          <AmberWarning>
            Changing scope mid-cycle re-classifies existing leads on the next
            evaluation pass.
          </AmberWarning>
        )}
      </div>

      <div className="rounded-md border border-border bg-card">
        <div className="border-b border-border px-3 py-2">
          <p className="m-0 text-sm font-semibold text-foreground">
            KPB Bonus Amounts
          </p>
          <p className="body-sm m-0">
            Per validity bonus configured on the lead form.
          </p>
        </div>
        <ul className="m-0 divide-y divide-border p-0">
          {draft.kpbBonuses.map((bonus) => (
            <li
              key={bonus.id}
              className="grid gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,160px)] sm:items-center"
            >
              <p className="m-0 text-sm font-medium text-foreground">
                {bonus.label}
              </p>
              <NairaInput
                ariaLabel={`Bonus amount for ${bonus.label}`}
                value={bonus.amount}
                onChange={(next) =>
                  update({
                    kpbBonuses: draft.kpbBonuses.map((b) =>
                      b.id === bonus.id ? { ...b, amount: next } : b,
                    ),
                  })
                }
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-(--surface-muted) px-3 py-2">
        <div>
          <p className="m-0 text-sm font-medium text-foreground">
            Lead Compensation Budget
          </p>
          <p className="body-sm m-0">
            Splits the lead pool out from the main budget when off.
          </p>
        </div>
        <Switch
          checked={draft.leadCompBudgetEnabled}
          onCheckedChange={(checked) =>
            update({ leadCompBudgetEnabled: checked })
          }
        />
      </div>
      {!draft.leadCompBudgetEnabled && (
        <div className="space-y-1.5">
          <Label htmlFor="carved-pool">Carved Pool (₦)</Label>
          <NairaInput
            id="carved-pool"
            value={draft.carvedPool}
            onChange={(next) => update({ carvedPool: next })}
            placeholder="Pool reserved for lead compensation"
          />
        </div>
      )}
    </SectionShell>
  )
}

// ─── section 3 — Geography & Spend ─────────────────────────────────────────

function GeographySection({
  draft,
  setDraft,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  const [addOpen, setAddOpen] = useState(false)

  const existingIds = new Set(draft.locationCaps.map((l) => l.id))
  const addable = ADDITIONAL_LOCATIONS.filter((l) => !existingIds.has(l.id))

  return (
    <SectionShell
      title="Geography & Spend"
      description="Who can join and how budget is split by location."
      applyFrom={draft.applyFrom.geography}
      onApplyFromChange={(next) =>
        update({ applyFrom: { ...draft.applyFrom, geography: next } })
      }
    >
      <div className="space-y-2">
        <Label>Human Selection — Geography</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              { value: 'currently_in', label: 'Currently in location' },
              { value: 'associated', label: 'Associated with location' },
              { value: 'open_to_all', label: 'Open to all (Nigeria)' },
            ] as const
          ).map((opt) => {
            const isActive = draft.geoEligibility === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  update({
                    geoEligibility: isActive ? null : opt.value,
                  })
                }
                className={cn(
                  'rounded-md border px-3 py-2 text-left text-sm transition-colors',
                  isActive
                    ? 'border-primary bg-(--selectable-selected-bg) text-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-accent',
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Human Selection — Category</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              { value: 'students', label: 'Current students only' },
              { value: 'open', label: 'Open to all' },
            ] as const
          ).map((opt) => {
            const isActive = draft.categoryEligibility === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  update({
                    categoryEligibility: isActive ? null : opt.value,
                  })
                }
                className={cn(
                  'rounded-md border px-3 py-2 text-left text-sm transition-colors',
                  isActive
                    ? 'border-primary bg-(--selectable-selected-bg) text-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-accent',
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Location spend caps</Label>
          <Popover open={addOpen} onOpenChange={setAddOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                disabled={addable.length === 0}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
              >
                <Plus aria-hidden className="size-3" />
                Add location
                <ChevronDown aria-hidden className="size-3" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-0">
              <div className="max-h-64 overflow-y-auto p-1">
                {addable.length === 0 ? (
                  <p className="body-sm m-0 px-3 py-3 text-center">
                    No more in-scope locations.
                  </p>
                ) : (
                  addable.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        update({
                          locationCaps: [
                            ...draft.locationCaps,
                            { id: loc.id, label: loc.label, amount: '' },
                          ],
                        })
                        setAddOpen(false)
                      }}
                      className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                    >
                      {loc.label}
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-1">
          {draft.locationCaps.map((loc) => (
            <div
              key={loc.id}
              className="grid gap-2 rounded-md border border-border bg-card px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,140px)_auto] sm:items-center"
            >
              <p className="m-0 text-sm font-medium text-foreground">
                {loc.label}
              </p>
              <NairaInput
                ariaLabel={`Spend cap for ${loc.label}`}
                value={loc.amount}
                onChange={(next) =>
                  update({
                    locationCaps: draft.locationCaps.map((l) =>
                      l.id === loc.id ? { ...l, amount: next } : l,
                    ),
                  })
                }
                placeholder="No cap"
              />
              <button
                type="button"
                onClick={() =>
                  update({
                    locationCaps: draft.locationCaps.filter(
                      (l) => l.id !== loc.id,
                    ),
                  })
                }
                aria-label={`Remove ${loc.label}`}
                className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-(--surface-muted) hover:text-destructive"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  )
}

// ─── section 4 — Cycle Ending ──────────────────────────────────────────────

function CycleEndingSection({
  draft,
  setDraft,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  return (
    <SectionShell
      title="Cycle Ending"
      description="Choose how cycles wrap up."
      applyFrom={draft.applyFrom.cycle_ending}
      onApplyFromChange={(next) =>
        update({
          applyFrom: { ...draft.applyFrom, cycle_ending: next },
        })
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            {
              value: 'auto',
              label: 'Auto-end (default)',
              body: 'Cycles close on their configured end date.',
            },
            {
              value: 'manual',
              label: 'Manual end',
              body: 'Requires an explicit end-cycle action.',
            },
          ] as const
        ).map((opt) => {
          const isActive = draft.cycleEndingMode === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => update({ cycleEndingMode: opt.value })}
              className={cn(
                'rounded-md border p-3 text-left transition-colors',
                isActive
                  ? 'border-primary bg-(--selectable-selected-bg)'
                  : 'border-border bg-card hover:bg-accent',
              )}
            >
              <p className="m-0 text-sm font-semibold text-foreground">
                {opt.label}
                {isActive && (
                  <span className="ml-2 inline-flex items-center rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground uppercase tracking-wide">
                    Current
                  </span>
                )}
              </p>
              <p className="body-sm m-0 mt-0.5">{opt.body}</p>
            </button>
          )
        })}
      </div>
      {draft.cycleEndingMode === 'manual' && (
        <AmberWarning>
          Cycle cannot exceed 10 days regardless of mode.
        </AmberWarning>
      )}
    </SectionShell>
  )
}

// ─── section 5 — Report ────────────────────────────────────────────────────

function ReportSection({
  draft,
  setDraft,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  return (
    <SectionShell
      title="Report"
      description="Template used when this campaign generates reports."
      applyFrom={draft.applyFrom.report}
      onApplyFromChange={(next) =>
        update({ applyFrom: { ...draft.applyFrom, report: next } })
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-(--surface-muted) px-3 py-2">
        <div className="flex items-center gap-2">
          <FileText
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
          <div>
            <p className="m-0 text-sm font-medium text-foreground">
              {draft.reportTemplate}
            </p>
            <p className="body-sm m-0">12 fields · last revised 18 days ago</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            toast.info(
              'Template picker — opens in a follow-up. Can only swap on the current unclosed or next cycle.',
            )
          }
        >
          <Search aria-hidden className="size-3.5" />
          Change template
        </Button>
      </div>
      <p className="body-sm m-0">
        Can only change for an unclosed current cycle or the next cycle. A
        closed cycle&apos;s report stays on its original template.
      </p>
    </SectionShell>
  )
}

// ─── section 6 — Budget Allocation ─────────────────────────────────────────

function BudgetSection({
  draft,
  setDraft,
}: {
  draft: SettingsDraft
  setDraft: (next: SettingsDraft) => void
}) {
  const update = (patch: Partial<SettingsDraft>) =>
    setDraft({ ...draft, ...patch })
  const threshold = Number(draft.allocationThreshold)
  const thresholdValid = Number.isFinite(threshold) && threshold > 0
  return (
    <SectionShell
      title="Budget Allocation"
      description="Limits on how spend rolls through cycles."
      applyFrom={draft.applyFrom.budget}
      onApplyFromChange={(next) =>
        update({ applyFrom: { ...draft.applyFrom, budget: next } })
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cycle-spend-cap">Cycle Spend Cap (optional)</Label>
          <NairaInput
            id="cycle-spend-cap"
            value={draft.cycleSpendCap}
            onChange={(next) => update({ cycleSpendCap: next })}
            placeholder="Leave blank for no cap"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="allocation-threshold">
            Allocation Timing Threshold (days)
          </Label>
          <Input
            id="allocation-threshold"
            type="number"
            inputMode="numeric"
            min={1}
            max={10}
            value={draft.allocationThreshold}
            onChange={(e) => update({ allocationThreshold: e.target.value })}
            className="tabular-nums"
          />
        </div>
      </div>
      <p className="body-sm m-0">
        If fewer than{' '}
        <span className="font-semibold text-foreground tabular-nums">
          {thresholdValid ? threshold : '—'}
        </span>{' '}
        day{thresholdValid && threshold === 1 ? '' : 's'} remain in a cycle, new
        budget won&apos;t be allocated until next cycle.
      </p>
    </SectionShell>
  )
}

// ─── main shell ────────────────────────────────────────────────────────────

export interface CampaignSettingsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaign: Campaign
}

export default function CampaignSettingsDrawer({
  open,
  onOpenChange,
  campaign,
}: CampaignSettingsDrawerProps) {
  const { user } = useAuth()
  const [baseline, setBaseline] = useState<SettingsDraft>(() =>
    buildInitialDraft(campaign),
  )
  const [draft, setDraft] = useState<SettingsDraft>(() =>
    buildInitialDraft(campaign),
  )
  const [auditLog, setAuditLog] =
    useState<ReadonlyArray<AuditEntry>>(SEED_AUDIT)

  // Reset draft + baseline whenever the drawer reopens or the campaign
  // identity changes so reopening always reflects the latest saved state.
  useEffect(() => {
    if (!open) return
    const initial = buildInitialDraft(campaign)
    setBaseline(initial)
    setDraft(initial)
  }, [open, campaign])

  // Diff-by-section so the Save button can stay dirty-gated against any
  // change and the audit log can attribute changes to their own section.
  const dirtySections = useMemo(
    () =>
      SECTION_META.filter((section) =>
        section.fields.some(
          (field) =>
            JSON.stringify(draft[field]) !== JSON.stringify(baseline[field]),
        ),
      ),
    [draft, baseline],
  )

  const isDirty = dirtySections.length > 0

  const handleSave = () => {
    if (!isDirty) return
    const savedAt = new Date().toISOString()
    const savedBy = user?.name ?? 'Unknown user'
    const newEntries: ReadonlyArray<AuditEntry> = dirtySections.map(
      (section) => {
        const changedCount = section.fields.filter(
          (field) =>
            JSON.stringify(draft[field]) !== JSON.stringify(baseline[field]),
        ).length
        return {
          setting: section.label,
          from: '— previous values',
          to:
            changedCount === 1
              ? '1 field updated'
              : `${changedCount} fields updated`,
          by: savedBy,
          timestampIso: savedAt,
          applyFrom: draft.applyFrom[section.id],
        }
      },
    )
    setAuditLog((prev) => [...newEntries, ...prev])
    setBaseline(draft)
    toast.info(`${campaign.name} settings saved`, {
      description:
        "Changes scoped by each section's Apply From timing. Backend wiring lands in a follow-up.",
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl lg:max-w-3xl"
        showCloseButton={false}
      >
        <SheetHeader className="flex flex-row items-start justify-between gap-3 border-b border-border p-4">
          <div className="min-w-0">
            <SheetTitle className="text-base">
              {campaign.name} — Settings
            </SheetTitle>
            <SheetDescription>
              Configure how this campaign behaves. Each section&apos;s changes
              respect its Apply From timing.
            </SheetDescription>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={!isDirty}
            >
              Save
            </Button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close settings"
              className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {campaign.pipelineType === 'traffic' && (
            <ConversionSection
              draft={draft}
              setDraft={setDraft}
              baseline={baseline}
            />
          )}
          {campaign.pipelineType === 'lead' && (
            <LeadValiditySection
              draft={draft}
              setDraft={setDraft}
              baseline={baseline}
            />
          )}
          <GeographySection draft={draft} setDraft={setDraft} />
          <CycleEndingSection draft={draft} setDraft={setDraft} />
          <ReportSection draft={draft} setDraft={setDraft} />
          <BudgetSection draft={draft} setDraft={setDraft} />
          <AuditTrail log={auditLog} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

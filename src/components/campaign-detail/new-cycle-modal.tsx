import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import { BUDGET_TIERS } from '#/constants/BUDGET_TIERS'
import type { Campaign } from '#/data/campaigns'
import type { CampaignAdvocate } from '#/data/campaign-advocates'
import type { Cycle } from '#/data/cycles'
import { destinationsForCampaign } from '#/data/campaign-destinations'
import { cn, formatNgn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import { Dialog, DialogContent, DialogTitle } from '#/components/ui/dialog'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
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

// ─── shared types ──────────────────────────────────────────────────────────

type StepIndex = 0 | 1 | 2 | 3 | 4 | 5
const STEPS = [
  'Overview',
  'Pipeline',
  'Config',
  'Restrictions',
  'Advocates',
  'Review',
] as const

type Urgency = 'low' | 'medium' | 'high'
type Objective = 'traffic' | 'lead_generation' | 'sales' | 'users' | 'advocate'
type Pipeline = 'traffic' | 'lead'
type LeadFormMode = 'keep' | 'edit' | 'replace'
type GeoEligibility = 'currently_in' | 'associated' | 'open_to_all' | null
type CategoryEligibility = 'students' | 'open' | null

interface DraftDestination {
  id: string
  label: string
  url: string
  anchorCost: string
  costVariance: string
}

interface DraftAdvocate {
  advocateId: string
  selected: boolean
  budgetTier: number | null
}

interface CycleDraft {
  cycleName: string
  cycleLength: string
  objective: Objective
  urgency: Urgency
  spendCap: string
  pipelineKind: Pipeline
  destinations: DraftDestination[]
  leadFormMode: LeadFormMode
  anchorLeadCost: string
  leadCostVariance: string
  geoEligibility: GeoEligibility
  categoryEligibility: CategoryEligibility
  spendCapsByLocation: Record<string, string>
  advocates: DraftAdvocate[]
}

// ─── option lists ──────────────────────────────────────────────────────────

const URGENCY_OPTIONS: ReadonlyArray<{ value: Urgency; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const OBJECTIVE_OPTIONS: ReadonlyArray<{ value: Objective; label: string }> = [
  { value: 'traffic', label: 'Traffic' },
  { value: 'lead_generation', label: 'Lead Generation' },
  { value: 'sales', label: 'Sales' },
  { value: 'users', label: 'Users' },
  { value: 'advocate', label: 'Advocate' },
]

// Mock inherited location list — real geography wires in when restrictions
// persist per cycle.
const INHERITED_LOCATIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'state:Lagos', label: 'Lagos (State)' },
  { id: 'zone:SW', label: 'SW — South West (Zone)' },
  { id: 'campus:c-unilag', label: 'UNILAG (Campus)' },
]

// ─── derivations ───────────────────────────────────────────────────────────

function emptyDestination(seed: number): DraftDestination {
  return {
    id: `d-${seed}-${Math.round(Math.random() * 1e6)}`,
    label: '',
    url: '',
    anchorCost: '',
    costVariance: '',
  }
}

function classifyAdvocate(
  advocate: CampaignAdvocate,
):
  | { kind: 'high'; label: 'High Performer' }
  | { kind: 'developing'; label: 'Developing' }
  | { kind: 'risk'; label: 'At Risk' }
  | { kind: 'breakout'; label: 'Breakout' }
  | { kind: 'unrated'; label: '—' } {
  const ratio = advocate.totalEarned / Math.max(advocate.totalBudget, 1)
  if (ratio === 0) return { kind: 'unrated', label: '—' }
  if (ratio >= 1.4) return { kind: 'breakout', label: 'Breakout' }
  if (ratio >= 1) return { kind: 'high', label: 'High Performer' }
  if (ratio >= 0.5) return { kind: 'developing', label: 'Developing' }
  return { kind: 'risk', label: 'At Risk' }
}

function previousConversions(advocate: CampaignAdvocate): number {
  return Math.round(advocate.totalEarned / Math.max(advocate.aoc, 1))
}

function buildInitialDraft(
  campaign: Campaign,
  previousCycle: Cycle | null,
  previousAdvocates: ReadonlyArray<CampaignAdvocate>,
): CycleDraft {
  const nextCycleNo = (previousCycle?.cycleNo ?? 0) + 1
  const seededDestinations = destinationsForCampaign(campaign.id).map((d) => ({
    id: d.id,
    label: d.label,
    url: 'https://example.com',
    anchorCost: '950',
    costVariance: '350',
  }))
  return {
    cycleName: `Cycle ${nextCycleNo}`,
    cycleLength: String(previousCycle?.cycleLength ?? 7),
    objective: 'traffic',
    urgency: 'medium',
    spendCap: '',
    pipelineKind: campaign.pipelineType,
    destinations:
      seededDestinations.length > 0
        ? seededDestinations
        : [emptyDestination(0)],
    leadFormMode: 'keep',
    anchorLeadCost: '1500',
    leadCostVariance: '500',
    geoEligibility: 'currently_in',
    categoryEligibility: 'students',
    spendCapsByLocation: {},
    advocates: previousAdvocates.map((a) => ({
      advocateId: a.id,
      selected: false,
      budgetTier: null,
    })),
  }
}

function spendCapNumber(draft: CycleDraft): number | null {
  const parsed = Number(draft.spendCap)
  if (!draft.spendCap.trim() || !Number.isFinite(parsed) || parsed <= 0) {
    return null
  }
  return parsed
}

// ─── presentational sub-components ─────────────────────────────────────────

function StepperPills({
  current,
  onJump,
}: {
  current: StepIndex
  onJump: (step: StepIndex) => void
}) {
  return (
    <ol className="m-0 flex w-full list-none items-center gap-1 overflow-x-auto p-0">
      {STEPS.map((label, idx) => {
        const isActive = idx === current
        const isComplete = idx < current
        return (
          <li key={label} className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onJump(idx as StepIndex)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[12px] transition-colors',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : isComplete
                    ? 'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text) hover:opacity-90'
                    : 'border-border bg-card text-muted-foreground hover:bg-accent',
              )}
            >
              <span className="inline-flex size-4 items-center justify-center rounded-full bg-white/20 text-[10px] font-semibold tabular-nums">
                {idx + 1}
              </span>
              {label}
            </button>
            {idx < STEPS.length - 1 && (
              <ChevronRight
                aria-hidden
                className="size-3 shrink-0 text-muted-foreground"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function InheritedChip() {
  return (
    <span className="inline-flex items-center rounded-full border border-(--chip-auto-border) bg-(--chip-auto-bg) px-2 py-0.5 text-[10px] font-medium tracking-wide text-(--chip-auto-text) uppercase">
      Inherited
    </span>
  )
}

function NairaInput({
  id,
  value,
  onChange,
  placeholder,
  ariaLabel,
}: {
  id?: string
  value: string
  onChange: (next: string) => void
  placeholder?: string
  ariaLabel?: string
}) {
  return (
    <div className="relative">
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

// ─── step 1: overview ──────────────────────────────────────────────────────

function StepOverview({
  draft,
  setDraft,
  inheritedAvailableBudget,
  previousCycleNo,
}: {
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
  inheritedAvailableBudget: number
  previousCycleNo: number | null
}) {
  const update = (patch: Partial<CycleDraft>) =>
    setDraft({ ...draft, ...patch })

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="cycle-name">Cycle Name</Label>
        <Input
          id="cycle-name"
          value={draft.cycleName}
          onChange={(e) => update({ cycleName: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cycle-length">Cycle Length (days)</Label>
        <Input
          id="cycle-length"
          type="number"
          inputMode="numeric"
          min={5}
          max={10}
          step={1}
          value={draft.cycleLength}
          onChange={(e) => update({ cycleLength: e.target.value })}
          className="tabular-nums"
        />
        <p className="body-sm m-0">5 to 10 days.</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cycle-urgency">Urgency</Label>
        <Select
          value={draft.urgency}
          onValueChange={(value) => update({ urgency: value as Urgency })}
        >
          <SelectTrigger id="cycle-urgency">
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
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="cycle-objective">Objective</Label>
        <Select
          value={draft.objective}
          onValueChange={(value) => update({ objective: value as Objective })}
        >
          <SelectTrigger id="cycle-objective">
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
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Label>Inherited Available Budget</Label>
          <InheritedChip />
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border bg-(--surface-muted) px-3 py-2">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {formatNgn(inheritedAvailableBudget)}
          </span>
          <span className="body-sm m-0">
            {previousCycleNo
              ? `carried from Cycle ${previousCycleNo}`
              : 'starting balance'}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cycle-spend-cap">Cycle Spend Cap (optional)</Label>
        <NairaInput
          id="cycle-spend-cap"
          value={draft.spendCap}
          onChange={(next) => update({ spendCap: next })}
          placeholder="Leave blank to use full inherited budget"
        />
        <p className="body-sm m-0">
          Sets an upper bound on what this cycle can spend.
        </p>
      </div>
    </div>
  )
}

// ─── step 2: pipeline ──────────────────────────────────────────────────────

function StepPipeline({
  campaign,
  draft,
  setDraft,
}: {
  campaign: Campaign
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
}) {
  const switching = draft.pipelineKind !== campaign.pipelineType
  const otherPipeline: Pipeline =
    campaign.pipelineType === 'traffic' ? 'lead' : 'traffic'

  const choose = (next: Pipeline) => {
    if (next === draft.pipelineKind) return
    setDraft({
      ...draft,
      pipelineKind: next,
      destinations:
        next === 'traffic'
          ? draft.destinations.length > 0
            ? draft.destinations.map((d) => ({
                ...d,
                label: '',
                url: '',
                anchorCost: '',
                costVariance: '',
              }))
            : [emptyDestination(0)]
          : draft.destinations,
      anchorLeadCost: next === 'lead' ? '' : draft.anchorLeadCost,
      leadCostVariance: next === 'lead' ? '' : draft.leadCostVariance,
      leadFormMode: next === 'lead' ? 'replace' : draft.leadFormMode,
    })
  }

  return (
    <div className="space-y-4">
      <h3 className="heading-md m-0">Which pipeline for this cycle?</h3>

      <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
        <PipelineCard
          label={`Keep ${campaign.pipelineType === 'traffic' ? 'Traffic' : 'Lead'} Pipeline`}
          body="Carries the campaign's existing pipeline forward into this cycle."
          selected={!switching}
          onSelect={() => choose(campaign.pipelineType)}
        />
        <PipelineCard
          label={`Switch to ${otherPipeline === 'traffic' ? 'Traffic' : 'Lead'} Pipeline`}
          body={
            otherPipeline === 'traffic'
              ? 'Advocates share a unique link that drives traffic to your destination.'
              : 'Advocates capture qualified leads through a form.'
          }
          selected={switching}
          onSelect={() => choose(otherPipeline)}
        />
      </div>

      {switching && (
        <div className="flex items-start gap-2 rounded-md border border-(--status-pending-border) bg-(--status-pending-bg) px-3 py-2 text-(--status-pending-text)">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="m-0 text-sm">
            Pipeline-specific settings (destinations, cost parameters, form)
            won&apos;t carry over. You&apos;ll configure them fresh in the next
            step. Non-pipeline settings (geography, spend caps, advocates) carry
            over regardless.
          </p>
        </div>
      )}
    </div>
  )
}

function PipelineCard({
  label,
  body,
  selected,
  onSelect,
}: {
  label: string
  body: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex flex-col items-start gap-1.5 rounded-lg border-2 p-3 text-left transition-colors',
        selected
          ? 'border-primary bg-(--selectable-selected-bg)'
          : 'border-border bg-card hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
      )}
    >
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <p className="m-0 text-[13px] text-muted-foreground">{body}</p>
    </button>
  )
}

// ─── step 3: pipeline config ───────────────────────────────────────────────

function StepConfig({
  campaign,
  draft,
  setDraft,
}: {
  campaign: Campaign
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
}) {
  if (draft.pipelineKind === 'traffic') {
    return <TrafficConfig draft={draft} setDraft={setDraft} />
  }
  return (
    <LeadConfig
      switched={campaign.pipelineType === 'traffic'}
      draft={draft}
      setDraft={setDraft}
    />
  )
}

function TrafficConfig({
  draft,
  setDraft,
}: {
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
}) {
  const updateDest = (id: string, patch: Partial<DraftDestination>) => {
    setDraft({
      ...draft,
      destinations: draft.destinations.map((d) =>
        d.id === id ? { ...d, ...patch } : d,
      ),
    })
  }
  const removeDest = (id: string) => {
    setDraft({
      ...draft,
      destinations: draft.destinations.filter((d) => d.id !== id),
    })
  }
  const addDest = () => {
    setDraft({
      ...draft,
      destinations: [...draft.destinations, emptyDestination(Date.now())],
    })
  }

  return (
    <div className="space-y-4">
      <p className="body-md m-0 text-muted-foreground">
        Traffic destinations carry the conversion target. Up to 2 per cycle.
      </p>
      {draft.destinations.map((dest, idx) => (
        <div
          key={dest.id}
          className="rounded-lg border border-border bg-card p-3"
        >
          <div className="mb-3 flex items-center justify-between">
            <h4 className="heading-md m-0">Destination {idx + 1}</h4>
            {draft.destinations.length > 1 && (
              <button
                type="button"
                onClick={() => removeDest(dest.id)}
                aria-label="Remove destination"
                className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-destructive"
              >
                <Trash2 aria-hidden className="size-3.5" />
                Remove
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`d-${dest.id}-label`}>Destination Label</Label>
              <Input
                id={`d-${dest.id}-label`}
                value={dest.label}
                onChange={(e) => updateDest(dest.id, { label: e.target.value })}
                placeholder="e.g. Installs"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`d-${dest.id}-url`}>Destination URL</Label>
              <Input
                id={`d-${dest.id}-url`}
                type="url"
                inputMode="url"
                value={dest.url}
                onChange={(e) => updateDest(dest.id, { url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`d-${dest.id}-anchor`}>Anchor Cost</Label>
              <NairaInput
                id={`d-${dest.id}-anchor`}
                value={dest.anchorCost}
                onChange={(next) => updateDest(dest.id, { anchorCost: next })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`d-${dest.id}-variance`}>Cost Variance</Label>
              <NairaInput
                id={`d-${dest.id}-variance`}
                value={dest.costVariance}
                onChange={(next) => updateDest(dest.id, { costVariance: next })}
              />
            </div>
          </div>
        </div>
      ))}

      {draft.destinations.length < 2 && (
        <button
          type="button"
          onClick={addDest}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <Plus aria-hidden className="size-3.5" />
          Add second destination
        </button>
      )}
    </div>
  )
}

function LeadConfig({
  switched,
  draft,
  setDraft,
}: {
  switched: boolean
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
}) {
  const update = (patch: Partial<CycleDraft>) =>
    setDraft({ ...draft, ...patch })

  return (
    <div className="space-y-4">
      {!switched && (
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h4 className="heading-md m-0">Current Lead form</h4>
              <p className="body-sm m-0">7 fields · last edited 12 days ago</p>
            </div>
            <span className="inline-flex items-center rounded-full border border-(--chip-auto-border) bg-(--chip-auto-bg) px-2 py-0.5 text-[10px] font-medium tracking-wide text-(--chip-auto-text) uppercase">
              Inherited
            </span>
          </div>
          <div role="radiogroup" className="mt-3 grid gap-2">
            {(
              [
                { value: 'keep', label: 'Keep existing form' },
                { value: 'replace', label: 'Replace with saved form' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.value}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 transition-colors',
                  draft.leadFormMode === opt.value
                    ? 'border-primary bg-(--selectable-selected-bg)'
                    : 'border-border bg-card hover:bg-accent',
                )}
              >
                <input
                  type="radio"
                  name="lead-form-mode"
                  className="size-3.5 accent-primary"
                  checked={draft.leadFormMode === opt.value}
                  onChange={() => update({ leadFormMode: opt.value })}
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            ))}
            <button
              type="button"
              onClick={() => {
                update({ leadFormMode: 'edit' })
                toast.info('Form builder — opens in a follow-up ticket.')
              }}
              className={cn(
                'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors',
                draft.leadFormMode === 'edit'
                  ? 'border-primary bg-(--selectable-selected-bg)'
                  : 'border-border bg-card hover:bg-accent',
              )}
            >
              <input
                type="radio"
                name="lead-form-mode"
                className="size-3.5 accent-primary"
                readOnly
                checked={draft.leadFormMode === 'edit'}
              />
              <span className="text-sm">
                Edit form
                <span className="text-muted-foreground">
                  {' '}
                  — opens form builder
                </span>
              </span>
            </button>
          </div>
        </div>
      )}

      {switched && (
        <div className="rounded-md border border-(--status-pending-border) bg-(--status-pending-bg) px-3 py-2 text-sm text-(--status-pending-text)">
          You&apos;ve switched to Lead. Configure the cost parameters below;
          attach a form from the form builder once it lands.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="anchor-lead-cost">Anchor Lead Cost</Label>
          <NairaInput
            id="anchor-lead-cost"
            value={draft.anchorLeadCost}
            onChange={(next) => update({ anchorLeadCost: next })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-cost-variance">Cost Variance</Label>
          <NairaInput
            id="lead-cost-variance"
            value={draft.leadCostVariance}
            onChange={(next) => update({ leadCostVariance: next })}
          />
        </div>
      </div>
    </div>
  )
}

// ─── step 4: restrictions ──────────────────────────────────────────────────

function StepRestrictions({
  draft,
  setDraft,
}: {
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
}) {
  const update = (patch: Partial<CycleDraft>) =>
    setDraft({ ...draft, ...patch })

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <h4 className="heading-md m-0">Geographic eligibility</h4>
          <InheritedChip />
        </div>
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
        <div className="flex items-center gap-2">
          <h4 className="heading-md m-0">Category eligibility</h4>
          <InheritedChip />
        </div>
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
        <div className="flex items-center gap-2">
          <h4 className="heading-md m-0">Location spend caps</h4>
          <InheritedChip />
        </div>
        <div className="space-y-2">
          {INHERITED_LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2"
            >
              <span className="text-sm font-medium text-foreground">
                {loc.label}
              </span>
              <div className="w-40">
                <NairaInput
                  value={draft.spendCapsByLocation[loc.id] ?? ''}
                  onChange={(next) =>
                    update({
                      spendCapsByLocation: {
                        ...draft.spendCapsByLocation,
                        [loc.id]: next,
                      },
                    })
                  }
                  placeholder="No cap"
                  ariaLabel={`Spend cap for ${loc.label}`}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="body-sm m-0 italic">
          Changes here only apply to this cycle. Campaign-level defaults are
          unchanged.
        </p>
      </div>
    </div>
  )
}

// ─── step 5: advocates ─────────────────────────────────────────────────────

function StepAdvocates({
  draft,
  setDraft,
  previousAdvocates,
  cycleSpendCap,
}: {
  draft: CycleDraft
  setDraft: (next: CycleDraft) => void
  previousAdvocates: ReadonlyArray<CampaignAdvocate>
  cycleSpendCap: number | null
}) {
  const tierCap =
    cycleSpendCap !== null ? Math.round(cycleSpendCap * 0.25) : null

  const update = (patch: Partial<CycleDraft>) =>
    setDraft({ ...draft, ...patch })

  const toggleAdvocate = (id: string) => {
    update({
      advocates: draft.advocates.map((a) =>
        a.advocateId === id ? { ...a, selected: !a.selected } : a,
      ),
    })
  }
  const setTier = (id: string, tier: number | null) => {
    update({
      advocates: draft.advocates.map((a) =>
        a.advocateId === id ? { ...a, budgetTier: tier } : a,
      ),
    })
  }

  const committed = draft.advocates.reduce(
    (sum, a) => (a.selected ? sum + (a.budgetTier ?? 0) : sum),
    0,
  )
  const overCap = cycleSpendCap !== null && committed > cycleSpendCap

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 font-semibold">
                <span className="sr-only">Select</span>
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Human ID
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Name
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Prev. Conv.
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Prev. Cost
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Evaluation
              </th>
              <th className="border-b border-border px-3 py-2 font-semibold">
                Budget Category
              </th>
            </tr>
          </thead>
          <tbody>
            {previousAdvocates.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  No advocates from the previous cycle. Add one below.
                </td>
              </tr>
            ) : (
              previousAdvocates.map((advocate) => {
                const draftRow = draft.advocates.find(
                  (a) => a.advocateId === advocate.id,
                )
                const evaluation = classifyAdvocate(advocate)
                const highlight =
                  evaluation.kind === 'high'
                    ? 'border-l-4 border-l-(--status-active-text)'
                    : evaluation.kind === 'risk'
                      ? 'border-l-4 border-l-(--status-pending-text)'
                      : ''
                return (
                  <tr
                    key={advocate.id}
                    className={cn(
                      'border-b border-border align-middle',
                      highlight,
                    )}
                  >
                    <td className="px-3 py-2">
                      <Checkbox
                        checked={draftRow?.selected ?? false}
                        onCheckedChange={() => toggleAdvocate(advocate.id)}
                        aria-label={`Select ${advocate.humanName}`}
                      />
                    </td>
                    <td className="px-3 py-2 font-mono text-[12px]">
                      {advocate.humanId}
                    </td>
                    <td className="px-3 py-2 text-sm font-medium text-foreground">
                      {advocate.humanName}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {previousConversions(advocate)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatNgn(advocate.totalEarned)}
                    </td>
                    <td className="px-3 py-2">
                      <EvaluationBadge evaluation={evaluation} />
                    </td>
                    <td className="px-3 py-2">
                      <TierSelect
                        value={draftRow?.budgetTier ?? null}
                        disabled={!draftRow?.selected}
                        cap={tierCap}
                        onChange={(next) => setTier(advocate.id, next)}
                      />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() =>
            toast.info('Add New Advocate modal — coming in a follow-up.')
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <Plus aria-hidden className="size-3.5" />
          Add New Advocate
        </button>
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[12px] tabular-nums',
            overCap
              ? 'border-(--status-failed-border) bg-(--status-failed-bg) text-(--status-failed-text)'
              : 'border-border bg-(--surface-muted) text-foreground',
          )}
        >
          <span className="font-semibold">{formatNgn(committed)}</span>
          <span className="text-muted-foreground">committed of</span>
          <span className="font-semibold">
            {cycleSpendCap !== null ? formatNgn(cycleSpendCap) : '—'}
          </span>
          <span className="text-muted-foreground">cap</span>
        </div>
      </div>
    </div>
  )
}

function EvaluationBadge({
  evaluation,
}: {
  evaluation: ReturnType<typeof classifyAdvocate>
}) {
  if (evaluation.kind === 'unrated') {
    return <span className="text-muted-foreground">—</span>
  }
  const className =
    evaluation.kind === 'breakout'
      ? 'border-(--status-breakout-border) bg-(--status-breakout-bg) text-(--status-breakout-text)'
      : evaluation.kind === 'high'
        ? 'border-(--status-active-border) bg-(--status-active-bg) text-(--status-active-text)'
        : evaluation.kind === 'developing'
          ? 'border-(--status-paused-border) bg-(--status-paused-bg) text-(--status-paused-text)'
          : 'border-(--status-pending-border) bg-(--status-pending-bg) text-(--status-pending-text)'
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
        className,
      )}
    >
      {evaluation.label}
    </span>
  )
}

function TierSelect({
  value,
  cap,
  disabled,
  onChange,
}: {
  value: number | null
  cap: number | null
  disabled?: boolean
  onChange: (next: number | null) => void
}) {
  return (
    <Select
      value={value === null ? undefined : String(value)}
      onValueChange={(next) => onChange(Number(next))}
      disabled={disabled}
    >
      <SelectTrigger className="h-8 w-24">
        <SelectValue placeholder="—" />
      </SelectTrigger>
      <SelectContent>
        {BUDGET_TIERS.map((tier) => {
          const exceeds = cap !== null && tier.value > cap
          return (
            <SelectItem
              key={tier.value}
              value={String(tier.value)}
              disabled={exceeds}
              className={exceeds ? 'opacity-60' : ''}
            >
              {tier.label}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}

// ─── step 6: review ────────────────────────────────────────────────────────

function StepReview({
  campaign,
  draft,
  previousAdvocates,
  previousCycle,
  cycleStartIso,
  cycleEndIso,
  onJump,
}: {
  campaign: Campaign
  draft: CycleDraft
  previousAdvocates: ReadonlyArray<CampaignAdvocate>
  previousCycle: Cycle | null
  cycleStartIso: string
  cycleEndIso: string
  onJump: (step: StepIndex) => void
}) {
  const selectedAdvocates = draft.advocates.filter((a) => a.selected)
  const totalCommitted = selectedAdvocates.reduce(
    (sum, a) => sum + (a.budgetTier ?? 0),
    0,
  )
  const advocateNames = selectedAdvocates
    .map((a) => previousAdvocates.find((x) => x.id === a.advocateId)?.humanName)
    .filter(Boolean)
    .join(', ')
  const pipelineChanged = draft.pipelineKind !== campaign.pipelineType
  const formatLocal = (iso: string) =>
    new Intl.DateTimeFormat('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso))

  return (
    <div className="space-y-3">
      <ReviewSection
        title="Cycle"
        onEdit={() => onJump(0)}
        rows={[
          ['Name', draft.cycleName],
          [
            'Length',
            `${draft.cycleLength || '—'} days · ${formatLocal(cycleStartIso)} → ${formatLocal(cycleEndIso)}`,
          ],
          ['Objective', draft.objective.replace('_', ' ')],
          ['Urgency', draft.urgency],
          [
            'Spend cap',
            draft.spendCap
              ? formatNgn(Number(draft.spendCap))
              : 'No cap (full inherited budget)',
          ],
        ]}
      />
      <ReviewSection
        title="Pipeline"
        onEdit={() => onJump(1)}
        rows={[
          ['Type', draft.pipelineKind === 'traffic' ? 'Traffic' : 'Lead'],
          [
            'Change',
            pipelineChanged
              ? `Switched from ${campaign.pipelineType === 'traffic' ? 'Traffic' : 'Lead'}`
              : 'No change',
          ],
        ]}
      />
      <ReviewSection
        title="Configuration"
        onEdit={() => onJump(2)}
        rows={
          draft.pipelineKind === 'traffic'
            ? [
                ['Destinations', String(draft.destinations.length)],
                [
                  'Cost summary',
                  draft.destinations
                    .map(
                      (d) =>
                        `${d.label || '—'}: ${
                          d.anchorCost ? `₦${d.anchorCost}` : '—'
                        } ± ${d.costVariance ? `₦${d.costVariance}` : '—'}`,
                    )
                    .join(' · ') || '—',
                ],
              ]
            : [
                ['Form', draft.leadFormMode],
                [
                  'Anchor Lead Cost',
                  draft.anchorLeadCost
                    ? formatNgn(Number(draft.anchorLeadCost))
                    : '—',
                ],
                [
                  'Cost Variance',
                  draft.leadCostVariance
                    ? formatNgn(Number(draft.leadCostVariance))
                    : '—',
                ],
              ]
        }
      />
      <ReviewSection
        title="Restrictions"
        onEdit={() => onJump(3)}
        rows={[
          ['Geography', draft.geoEligibility ?? '—'],
          ['Category', draft.categoryEligibility ?? '—'],
          [
            'Capped locations',
            Object.values(draft.spendCapsByLocation).filter(Boolean).length
              ? `${Object.values(draft.spendCapsByLocation).filter(Boolean).length} of ${INHERITED_LOCATIONS.length}`
              : 'None capped',
          ],
        ]}
      />
      <ReviewSection
        title="Advocates"
        onEdit={() => onJump(4)}
        rows={[
          ['Selected', String(selectedAdvocates.length)],
          ['Total committed', formatNgn(totalCommitted)],
          ...(advocateNames
            ? ([['Names', advocateNames]] as Array<[string, string]>)
            : []),
        ]}
      />
      {previousCycle && (
        <p className="body-sm m-0 italic">
          Previous cycle: C{previousCycle.cycleNo} ·{' '}
          {previousCycle.status === 'closed' ? 'ended' : 'still active'}
        </p>
      )}
    </div>
  )
}

function ReviewSection({
  title,
  rows,
  onEdit,
}: {
  title: string
  rows: ReadonlyArray<readonly [string, string]>
  onEdit: () => void
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onEdit}
          className="text-left text-sm font-semibold text-foreground hover:underline"
        >
          {title}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="text-[12px] text-primary hover:underline"
        >
          Edit
        </button>
      </div>
      <dl className="mt-2 grid gap-x-3 gap-y-1 sm:grid-cols-[160px_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-[12px] text-muted-foreground">{label}</dt>
            <dd className="m-0 text-[13px] capitalize text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

// ─── main shell ────────────────────────────────────────────────────────────

export interface NewCycleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaign: Campaign
  previousCycle: Cycle | null
  previousAdvocates: ReadonlyArray<CampaignAdvocate>
}

export default function NewCycleModal({
  open,
  onOpenChange,
  campaign,
  previousCycle,
  previousAdvocates,
}: NewCycleModalProps) {
  const [step, setStep] = useState<StepIndex>(0)
  const [draft, setDraft] = useState<CycleDraft>(() =>
    buildInitialDraft(campaign, previousCycle, previousAdvocates),
  )

  // Reset the wizard whenever the modal closes so reopening starts fresh.
  useEffect(() => {
    if (!open) {
      setStep(0)
      setDraft(buildInitialDraft(campaign, previousCycle, previousAdvocates))
    }
  }, [open, campaign, previousCycle, previousAdvocates])

  const inheritedAvailableBudget = previousCycle
    ? Math.max(0, previousCycle.totalBudget - previousCycle.totalSpend)
    : campaign.totalBudget
  const cycleSpendCap = spendCapNumber(draft) ?? inheritedAvailableBudget

  // Dates: start the day after the previous cycle ends (or today if there's
  // no previous), end is start + length.
  const startIso = useMemo(() => {
    const base = previousCycle ? new Date(previousCycle.endDate) : new Date()
    if (previousCycle) base.setDate(base.getDate() + 1)
    return base.toISOString()
  }, [previousCycle])
  const endIso = useMemo(() => {
    const start = new Date(startIso)
    const length = Math.max(1, Math.min(31, Number(draft.cycleLength) || 7))
    start.setDate(start.getDate() + length)
    return start.toISOString()
  }, [startIso, draft.cycleLength])

  const selectedCount = draft.advocates.filter((a) => a.selected).length
  const previousEnded = previousCycle?.status === 'closed'

  // Feedback build: clicking Next is a free pass through every step. The
  // running-total chip on step 5 still surfaces over-cap warnings so the
  // user can self-correct, but progression isn't gated. Matches the wizard
  // free-pass behaviour from KAN-31.

  const goNext = () => {
    if (step >= STEPS.length - 1) return
    setStep((step + 1) as StepIndex)
  }
  const goBack = () => {
    if (step === 0) return
    setStep((step - 1) as StepIndex)
  }

  const saveDraft = () => {
    onOpenChange(false)
    toast.info(`${draft.cycleName} saved as draft`, {
      description: 'It will appear on the cycle row with a Draft badge.',
    })
  }
  const saveAndActivate = () => {
    if (!previousEnded && previousCycle) return
    onOpenChange(false)
    toast.info(`${draft.cycleName} activated`, {
      description: `${selectedCount} advocate${selectedCount === 1 ? '' : 's'} assigned. Tracking links queued.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[80vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
        showCloseButton
      >
        <header className="border-b border-border px-5 pt-5 pb-3">
          <DialogTitle className="text-base">
            New Cycle — <span className="font-semibold">{campaign.name}</span>
          </DialogTitle>
          <p className="body-sm m-0 mt-0.5">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </p>
          <div className="mt-3">
            <StepperPills current={step} onJump={setStep} />
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {step === 0 && (
            <StepOverview
              draft={draft}
              setDraft={setDraft}
              inheritedAvailableBudget={inheritedAvailableBudget}
              previousCycleNo={previousCycle?.cycleNo ?? null}
            />
          )}
          {step === 1 && (
            <StepPipeline
              campaign={campaign}
              draft={draft}
              setDraft={setDraft}
            />
          )}
          {step === 2 && (
            <StepConfig campaign={campaign} draft={draft} setDraft={setDraft} />
          )}
          {step === 3 && <StepRestrictions draft={draft} setDraft={setDraft} />}
          {step === 4 && (
            <StepAdvocates
              draft={draft}
              setDraft={setDraft}
              previousAdvocates={previousAdvocates}
              cycleSpendCap={cycleSpendCap}
            />
          )}
          {step === 5 && (
            <StepReview
              campaign={campaign}
              draft={draft}
              previousAdvocates={previousAdvocates}
              previousCycle={previousCycle}
              cycleStartIso={startIso}
              cycleEndIso={endIso}
              onJump={setStep}
            />
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-(--surface-muted) px-5 py-3">
          {step === 0 ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={goBack}>
              <ArrowLeft aria-hidden className="size-3.5" />
              Back
            </Button>
          )}

          {step < STEPS.length - 1 && (
            <Button type="button" onClick={goNext}>
              Next
              <ArrowRight aria-hidden className="size-3.5" />
            </Button>
          )}

          {step === STEPS.length - 1 && (
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={saveDraft}>
                Save as Draft
              </Button>
              {previousCycle && !previousEnded ? (
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0} className="inline-flex">
                        <Button
                          type="button"
                          disabled
                          onClick={saveAndActivate}
                        >
                          Save &amp; Activate
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Previous cycle must end before this can be activated.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <Button type="button" onClick={saveAndActivate}>
                  Save &amp; Activate
                </Button>
              )}
            </div>
          )}
        </footer>
      </DialogContent>
    </Dialog>
  )
}

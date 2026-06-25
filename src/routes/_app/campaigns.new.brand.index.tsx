import { useMemo, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Building2, CheckCircle2, PlusCircle, Search } from 'lucide-react'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { ROUTES } from '#/constants/ROUTES'
import { QUERY_KEYS } from '#/constants/QUERY_KEYS'
import { api } from '#/integrations/api'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Skeleton } from '#/components/ui/skeleton'
import EmptyState from '#/components/shared/empty-state'
import Stepper from '#/components/forms/stepper'
import type { Brand } from '#/data/brands'

export const Route = createFileRoute('/_app/campaigns/new/brand/')({
  component: BrandSelectorStep,
})

function brandMatches(brand: Brand, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    brand.name.toLowerCase().includes(q) ||
    brand.shortcode.toLowerCase().includes(q) ||
    brand.industry.toLowerCase().includes(q)
  )
}

function BrandCard({
  brand,
  selected,
  onSelect,
}: {
  brand: Brand
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'relative flex items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        selected
          ? 'border-primary bg-(--selectable-selected-bg)'
          : 'border-border bg-card hover:border-(--selectable-hover-border) hover:bg-(--selectable-hover-bg)',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-md text-xs font-semibold',
          selected
            ? 'bg-primary text-primary-foreground'
            : 'bg-(--surface-muted) text-foreground',
        )}
      >
        {brand.shortcode}
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[14px] font-semibold text-foreground">
          {brand.name}
        </p>
        <p className="body-sm m-0 truncate">{brand.industry}</p>
      </div>
      {selected && (
        <CheckCircle2
          aria-hidden
          className="absolute top-3 right-3 size-5 text-primary"
        />
      )}
    </button>
  )
}

function SelectedBrandSummary({ brand }: { brand: Brand }) {
  return (
    <div className="rounded-lg border border-primary bg-(--selectable-selected-bg) p-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 aria-hidden className="size-4 text-primary" />
        <span className="label-sm text-(--status-active-text)">
          Selected brand
        </span>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <div>
          <dt className="body-sm m-0">Name</dt>
          <dd className="m-0 text-[14px] font-semibold text-foreground">
            {brand.name}
          </dd>
        </div>
        <div>
          <dt className="body-sm m-0">Shortcode</dt>
          <dd className="m-0 font-mono text-[13px] text-foreground">
            {brand.shortcode}
          </dd>
        </div>
        <div>
          <dt className="body-sm m-0">Industry</dt>
          <dd className="m-0 text-[14px] text-foreground">{brand.industry}</dd>
        </div>
        <div>
          <dt className="body-sm m-0">Primary contact</dt>
          <dd className="m-0 text-[14px] text-foreground">
            {brand.primaryContactName}
          </dd>
        </div>
      </dl>
    </div>
  )
}

function BrandSelectorStep() {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const navigate = useNavigate()

  const brandsQuery = useQuery({
    queryKey: QUERY_KEYS.brands.list(),
    queryFn: () => api.brands.list(),
  })

  const brands = brandsQuery.data ?? []
  const isLoading = brandsQuery.isPending
  const hasNoBrands = !isLoading && brands.length === 0

  const filtered = useMemo(
    () => brands.filter((b) => brandMatches(b, query.trim())),
    [brands, query],
  )

  const selectedBrand = useMemo(
    () => brands.find((b) => b.id === selectedId) ?? null,
    [brands, selectedId],
  )

  const handleNext = () => {
    // Feedback build: clicking Next is a free pass. Forward the brand only
    // when one happens to be selected.
    navigate({
      to: ROUTES.campaignsNewDetails,
      search: selectedBrand ? { brand: selectedBrand.id } : {},
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={0} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Select a brand</h1>
        <p className="body-md m-0 text-muted-foreground">
          Choose the brand this campaign will run for.
        </p>
      </div>

      {hasNoBrands ? (
        <div className="mt-8">
          <EmptyState
            icon={Building2}
            heading="No brands on the platform yet."
            body="Add the first brand to start running campaigns for it."
            action={
              <Button asChild>
                <Link to={ROUTES.campaignsNewBrandNew}>
                  <PlusCircle aria-hidden className="size-4" />
                  Create a new brand
                </Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="relative mt-6">
            <Search
              aria-hidden
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search brands..."
              aria-label="Search brands"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="pl-9"
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {isLoading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-[72px] w-full rounded-lg" />
                ))
              : filtered.map((brand) => (
                  <BrandCard
                    key={brand.id}
                    brand={brand}
                    selected={selectedId === brand.id}
                    onSelect={() => setSelectedId(brand.id)}
                  />
                ))}
          </div>

          {!isLoading && filtered.length === 0 && (
            <p
              role="status"
              className="body-md mt-6 text-center text-muted-foreground"
            >
              No brands match &ldquo;{query}&rdquo;.
            </p>
          )}

          {selectedBrand && (
            <div className="mt-6">
              <SelectedBrandSummary brand={selectedBrand} />
            </div>
          )}
        </>
      )}

      <div className="mt-8 flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button asChild variant="ghost">
          <Link to={ROUTES.dashboard}>Cancel</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={ROUTES.campaignsNew}>Back</Link>
        </Button>
        <Button type="button" onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  )
}

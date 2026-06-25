import { useState } from 'react'
import { useParams, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { MoreVertical, Plus, BarChart3, Inbox } from 'lucide-react'

import { MOCK_BRANDS } from '#/data/brands'
import { MOCK_CAMPAIGNS } from '#/data/campaigns'
import type { Campaign } from '#/data/campaigns'
import { MOCK_CYCLES } from '#/data/cycles'
import type { Cycle } from '#/data/cycles'
import { ADMIN_ROLES } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import RoleGuard from '#/components/shared/role-guard'
import MetricTile from '#/components/shared/metric-tile'
import DateRangeFilter from '#/components/layout/date-range-filter'
import EmptyState from '#/components/shared/empty-state'
import EditBrandModal from '#/components/modals/edit-brand-modal'
import ContactInfoDrawer from '#/components/modals/contact-info-drawer'
import AddContactModal from '#/components/modals/add-contact-modal'
import type { BrandContact } from '#/components/modals/contact-info-drawer'
import DataTable from '#/components/tables/data-table'
import TablePagination from '#/components/tables/table-pagination'
import { Button } from '#/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { formatNgn, cn } from '#/lib/utils'

export const Route = createFileRoute('/_app/brands/$brandId')({
  component: () => (
    <RoleGuard allowedRoles={ADMIN_ROLES}>
      <BrandDetailPage />
    </RoleGuard>
  ),
})

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function ShortcodeBadge({ shortcode }: { shortcode: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-1.5 py-0.5 font-mono text-xs font-bold tracking-widest uppercase',
        'border border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)',
      )}
    >
      {shortcode}
    </span>
  )
}

function BrandDetailPage() {
  const { brandId } = useParams({ from: '/_app/brands/$brandId' })
  const navigate = useNavigate()
  const [dateFilter, setDateFilter] = useState<
    'today' | 'last_7' | 'this_cycle' | 'all_time' | 'custom'
  >('all_time')
  const [showEditBrandModal, setShowEditBrandModal] = useState(false)
  const [showContactInfoDrawer, setShowContactInfoDrawer] = useState(false)
  const [showAddContactModal, setShowAddContactModal] = useState(false)

  // Find the brand
  const brand = MOCK_BRANDS.find((b) => b.id === brandId)
  if (!brand) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Brand not found</p>
      </div>
    )
  }

  // Filter campaigns by brand
  const brandCampaigns = MOCK_CAMPAIGNS.filter((c) => c.brand === brand.name)
  const brandCycles = MOCK_CYCLES.filter((c) => c.brand === brand.name)

  // Mock contacts data for this brand
  const [brandContacts, setBrandContacts] = useState<BrandContact[]>([
    {
      id: 'c-1',
      firstName: brand.primaryContactName.split(' ')[0],
      lastName: brand.primaryContactName.split(' ').slice(1).join(' '),
      role: 'Primary Contact',
      email: 'contact@' + brand.name.toLowerCase().replace(/\s+/g, '') + '.com',
      whatsappNumber: '+234 800 000 0001',
      isActive: true,
    },
    {
      id: 'c-2',
      firstName: 'Aisha',
      lastName: 'Mohammed',
      role: 'Account Manager',
      email: 'aisha@' + brand.name.toLowerCase().replace(/\s+/g, '') + '.com',
      whatsappNumber: '+234 800 000 0002',
      isActive: true,
    },
  ])

  // Mock advocates data for this brand
  const brandAdvocates = [
    {
      id: 'ADV-001',
      firstName: 'Ada',
      lastName: 'Okeke',
      campaignsCount: 5,
      cyclesCount: 15,
      totalAllocated: 2_450_000,
      totalEarned: 1_870_000,
      avgPerformance: 78,
      totalConversions: 342,
    },
    {
      id: 'ADV-002',
      firstName: 'Tunde',
      lastName: 'Adebayo',
      campaignsCount: 3,
      cyclesCount: 8,
      totalAllocated: 1_680_000,
      totalEarned: 1_245_000,
      avgPerformance: 82,
      totalConversions: 198,
    },
    {
      id: 'ADV-003',
      firstName: 'Chioma',
      lastName: 'Eze',
      campaignsCount: 4,
      cyclesCount: 12,
      totalAllocated: 1_920_000,
      totalEarned: 1_456_000,
      avgPerformance: 75,
      totalConversions: 285,
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <Avatar size="lg" className="h-20 w-20">
              <AvatarImage src="" alt={brand.name} />
              <AvatarFallback>{getInitials(brand.name)}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <h1 className="heading-xl m-0">{brand.name}</h1>
              <div className="flex items-center gap-3">
                <ShortcodeBadge shortcode={brand.shortcode} />
                <span className="body-sm text-muted-foreground">
                  {brand.industry}
                </span>
              </div>
              <div className="space-y-1">
                <p className="body-sm m-0 text-muted-foreground">
                  Primary contact:{' '}
                  <span className="font-medium">
                    {brand.primaryContactName}
                  </span>
                </p>
                <p className="body-xs m-0 text-muted-foreground">
                  Joined May 10, 2024
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() =>
                navigate({
                  to: ROUTES.campaignsNew,
                  search: { brand_id: brandId },
                })
              }
            >
              <Plus className="size-4" />
              Create Campaign
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Brand Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setShowContactInfoDrawer(true)}
                >
                  Contact Info
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowEditBrandModal(true)}>
                  Edit Brand
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  Delete Brand
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Metric Tiles */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <MetricTile
            label="Total Allocations"
            value={formatNgn(brand.totalBudget)}
            delta={12}
          />
          <MetricTile
            label="Budget Spend"
            value={formatNgn(brand.totalSpend)}
            delta={-5}
          />
          <MetricTile
            label="Conversions"
            value={brand.totalConversions.toLocaleString()}
            delta={8}
          />
          <MetricTile
            label="Humans"
            value={brand.humansEngaged.toLocaleString()}
            delta={15}
          />
          <MetricTile
            label="CTR"
            value={`${(brand.avgCpc * 0.001).toFixed(1)}%`}
            delta={3}
          />
        </div>

        {/* Date Filter */}
        <DateRangeFilter value={dateFilter} onChange={setDateFilter} />
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList variant="line">
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="cycles">Cycles</TabsTrigger>
          <TabsTrigger value="advocates">Advocates</TabsTrigger>
          <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
        </TabsList>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <CampaignsTable campaigns={brandCampaigns} />
        </TabsContent>

        {/* Cycles Tab */}
        <TabsContent value="cycles" className="space-y-4">
          <CyclesTable cycles={brandCycles} />
        </TabsContent>

        {/* Advocates Tab */}
        <TabsContent value="advocates" className="space-y-4">
          <AdvocatesTable advocates={brandAdvocates} />
        </TabsContent>

        {/* Intelligence Tab */}
        <TabsContent value="intelligence" className="space-y-6">
          <IntelligenceSection />
        </TabsContent>
      </Tabs>

      {/* Add Contact Modal */}
      <AddContactModal
        open={showAddContactModal}
        onClose={() => setShowAddContactModal(false)}
        onAdd={async (data) => {
          // TODO: Call API to add contact
          // const response = await fetch(`/api/brands/${brand.id}/contacts`, {
          //   method: 'POST',
          //   headers: { 'Content-Type': 'application/json' },
          //   body: JSON.stringify(data),
          // })
          // const result = await response.json()
          // setBrandContacts([...brandContacts, result.contact])

          // Mock response
          const newContact: BrandContact = {
            id: `c-${Date.now()}`,
            ...data,
            isActive: true,
          }
          setBrandContacts([...brandContacts, newContact])

          return {
            accessLink: `https://app.scaloo.com/brand/view/${Math.random().toString(36).substring(7)}`,
            password:
              Math.random().toString(36).substring(2, 15) +
              Math.random().toString(36).substring(2, 15),
          }
        }}
      />

      {/* Contact Info Drawer */}
      <ContactInfoDrawer
        open={showContactInfoDrawer}
        contacts={brandContacts}
        onClose={() => setShowContactInfoDrawer(false)}
        onAddContact={() => {
          setShowAddContactModal(true)
        }}
        onRemoveContact={(contactId) => {
          // TODO: Call API to remove contact
          setBrandContacts(brandContacts.filter((c) => c.id !== contactId))
          console.log('Remove contact:', contactId)
        }}
        onRegeneratePassword={(contactId) => {
          // TODO: Call API to regenerate password
          console.log('Regenerate password for:', contactId)
        }}
      />

      {/* Edit Brand Modal */}
      <EditBrandModal
        open={showEditBrandModal}
        brand={{
          id: brand.id,
          name: brand.name,
          shortcode: brand.shortcode,
          industry: brand.industry,
          primaryContactName: brand.primaryContactName,
        }}
        onClose={() => setShowEditBrandModal(false)}
        onSave={async (data) => {
          // TODO: Call API to update brand
          // const response = await fetch(`/api/brands/${brand.id}`, {
          //   method: 'PATCH',
          //   headers: { 'Content-Type': 'application/json' },
          //   body: JSON.stringify(data),
          // })
          // Handle response and update state
          console.log('Brand update:', data)
        }}
      />
    </div>
  )
}

function CampaignsTable({ campaigns }: { campaigns: Campaign[] }) {
  const navigate = useNavigate()

  const columns: ColumnDef<Campaign>[] = [
    {
      accessorKey: 'name',
      header: 'Campaign Name',
      cell: ({ row }) => (
        <button
          onClick={() => navigate({ to: `/campaigns/${row.original.id}` })}
          className="font-medium text-primary hover:underline"
        >
          {row.original.name}
        </button>
      ),
    },
    {
      accessorKey: 'humans',
      header: 'Humans',
      cell: ({ row }) => row.original.humans.toLocaleString(),
    },
    {
      accessorKey: 'cycleCount',
      header: 'Cycles #',
    },
    {
      accessorKey: 'pipelineType',
      header: 'Type',
      cell: ({ row }) =>
        row.original.pipelineType === 'traffic' ? 'Traffic' : 'Lead',
    },
    {
      accessorKey: 'startDate',
      header: 'Start',
      cell: ({ row }) =>
        new Date(row.original.startDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      accessorKey: 'endDate',
      header: 'End',
      cell: ({ row }) =>
        new Date(row.original.endDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      accessorKey: 'totalBudget',
      header: 'Total Budget (₦)',
      cell: ({ row }) => formatNgn(row.original.totalBudget),
    },
    {
      accessorKey: 'totalSpend',
      header: 'Total Spend (₦)',
      cell: ({ row }) => formatNgn(row.original.totalSpend),
    },
  ]

  const table = useReactTable({
    data: campaigns,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (campaigns.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        heading="No campaigns"
        body="This brand doesn't have any campaigns yet."
      />
    )
  }

  return (
    <div className="space-y-4">
      <DataTable table={table} emptyMessage="No campaigns." />
      <TablePagination table={table} />
    </div>
  )
}

function CyclesTable({ cycles }: { cycles: Cycle[] }) {
  const columns: ColumnDef<Cycle>[] = [
    {
      accessorKey: 'campaignName',
      header: 'Campaign Name',
      cell: ({ row }) => (
        <span className="font-medium">{row.original.campaignName}</span>
      ),
    },
    {
      accessorKey: 'cycleNo',
      header: 'Cycle No.',
      cell: ({ row }) => `#${row.original.cycleNo}`,
    },
    {
      accessorKey: 'id',
      header: 'Objective',
      cell: () => <span className="text-muted-foreground">Standard</span>,
    },
    {
      accessorKey: 'cycleLength',
      header: 'Length',
      cell: ({ row }) => `${row.original.cycleLength} days`,
    },
    {
      accessorKey: 'startDate',
      header: 'Start',
      cell: ({ row }) =>
        new Date(row.original.startDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      accessorKey: 'endDate',
      header: 'End',
      cell: ({ row }) =>
        new Date(row.original.endDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      accessorKey: 'humans',
      header: 'Humans',
      cell: ({ row }) => row.original.humans.toLocaleString(),
    },
    {
      accessorKey: 'totalBudget',
      header: 'Budget (₦)',
      cell: ({ row }) => formatNgn(row.original.totalBudget),
    },
    {
      accessorKey: 'totalSpend',
      header: 'Spend (₦)',
      cell: ({ row }) => formatNgn(row.original.totalSpend),
    },
    {
      accessorKey: 'avgCpa',
      header: 'Conversions',
      cell: ({ row }) => row.original.avgCpa.toLocaleString(),
    },
  ]

  const table = useReactTable({
    data: cycles,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (cycles.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        heading="No cycles"
        body="This brand doesn't have any cycles yet."
      />
    )
  }

  return (
    <div className="space-y-4">
      <DataTable table={table} emptyMessage="No cycles." />
      <TablePagination table={table} />
    </div>
  )
}

function AdvocatesTable({
  advocates,
}: {
  advocates: Array<{
    id: string
    firstName: string
    lastName: string
    campaignsCount: number
    cyclesCount: number
    totalAllocated: number
    totalEarned: number
    avgPerformance: number
    totalConversions: number
  }>
}) {
  const columns: ColumnDef<(typeof advocates)[0]>[] = [
    {
      accessorKey: 'id',
      header: 'Human ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.id}</span>
      ),
    },
    {
      accessorKey: 'firstName',
      header: 'First Name',
    },
    {
      accessorKey: 'lastName',
      header: 'Last Name',
    },
    {
      accessorKey: 'campaignsCount',
      header: 'Campaigns #',
    },
    {
      accessorKey: 'cyclesCount',
      header: 'Cycles #',
    },
    {
      accessorKey: 'totalAllocated',
      header: 'Total Allocated (₦)',
      cell: ({ row }) => formatNgn(row.original.totalAllocated),
    },
    {
      accessorKey: 'totalEarned',
      header: 'Total Earned (₦)',
      cell: ({ row }) => formatNgn(row.original.totalEarned),
    },
    {
      accessorKey: 'avgPerformance',
      header: 'Avg Performance',
      cell: ({ row }) => `${row.original.avgPerformance}%`,
    },
    {
      accessorKey: 'totalConversions',
      header: 'Total Conversions',
      cell: ({ row }) => row.original.totalConversions.toLocaleString(),
    },
  ]

  const table = useReactTable({
    data: advocates,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (advocates.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        heading="No advocates"
        body="This brand doesn't have any advocates yet."
      />
    )
  }

  return (
    <div className="space-y-4">
      <DataTable table={table} emptyMessage="No advocates." />
      <TablePagination table={table} />
    </div>
  )
}

function IntelligenceSection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="heading-lg m-0">Performance Intelligence</h2>
        <Button variant="outline" size="sm">
          Download Report
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart Placeholders */}
        <ChartCard title="Top performing advocates" />
        <ChartCard title="Geographic performance breakdown" />
        <ChartCard title="Best pipeline type comparison" />
        <ChartCard title="Cost efficiency trend" />
        <ChartCard title="Conversion volume trend" />
      </div>
    </div>
  )
}

function ChartCard({ title }: { title: string }) {
  const [showTable, setShowTable] = useState(false)

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="body-lg m-0 font-semibold">{title}</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowTable(!showTable)}
        >
          {showTable ? 'View Chart' : 'View data table'}
        </Button>
      </div>

      {!showTable ? (
        <EmptyState
          icon={BarChart3}
          heading="No data available"
          body="Performance data will appear here as campaigns progress."
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded bg-muted p-3 text-sm">
            <span>Metric</span>
            <span>Value</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Data table summary will be displayed here.
          </p>
        </div>
      )}
    </div>
  )
}

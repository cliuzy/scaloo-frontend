import { useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Eye, Edit2, Pause, Plus, Trash2 } from 'lucide-react'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  VisibilityState,
} from '@tanstack/react-table'

import { MOCK_BRANDS } from '#/data/brands'
import type { Brand } from '#/data/brands'
import { ADMIN_ROLES } from '#/constants/ROLES'
import RoleGuard from '#/components/shared/role-guard'
import { Button } from '#/components/ui/button'
import PageTitle from '#/components/shared/page-title'
import DateRangeFilter from '#/components/layout/date-range-filter'
import MetricTile from '#/components/shared/metric-tile'
import DataTable from '#/components/tables/data-table'
import ColumnVisibilityToggle from '#/components/tables/column-visibility-toggle'
import ExportCsvButton from '#/components/tables/export-csv-button'
import TablePagination from '#/components/tables/table-pagination'
import EmptyState from '#/components/shared/empty-state'
import ConfirmModal from '#/components/modals/confirm-modal'
import EditBrandModal from '#/components/modals/edit-brand-modal'
import { formatNgn, cn } from '#/lib/utils'

export const Route = createFileRoute('/_app/brands/')({
  component: BrandsIndexPage,
})

function ShortcodeBadge({ shortcode }: { shortcode: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold tracking-wider uppercase',
        'border-(--status-approved-border) bg-(--status-approved-bg) text-(--status-approved-text)',
      )}
    >
      {shortcode}
    </span>
  )
}

function BrandName({ name }: { name: string }) {
  return <span className="font-medium">{name}</span>
}

function BrandsIndexPageContent() {
  const [dateFilter, setDateFilter] = useState<
    'today' | 'last_7' | 'this_cycle' | 'all_time' | 'custom'
  >('all_time')
  const [editingBrand, setEditingBrand] = useState<Brand | undefined>()
  const [showEditBrandModal, setShowEditBrandModal] = useState(false)
  const [suspendingBrand, setSuspendingBrand] = useState<Brand | undefined>()
  const [suspendModalOpen, setSuspendModalOpen] = useState(false)
  const [deletingBrand, setDeletingBrand] = useState<Brand | undefined>()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const brands = MOCK_BRANDS

  // Calculate metrics
  const totalBudget = brands.reduce((sum, b) => sum + b.totalBudget, 0)
  const totalSpend = brands.reduce((sum, b) => sum + b.totalSpend, 0)
  const budgetAvailable = totalBudget - totalSpend
  const activeBrands = brands.length
  const totalCampaigns = brands.reduce((sum, b) => sum + b.campaignsRun, 0)
  const avgCampaignsPerBrand =
    activeBrands > 0 ? totalCampaigns / activeBrands : 0

  const handleEditBrand = (brand: Brand) => {
    setEditingBrand(brand)
    setShowEditBrandModal(true)
  }

  const handleSuspendBrand = (brand: Brand) => {
    setSuspendingBrand(brand)
    setSuspendModalOpen(true)
  }

  const handleDeleteBrand = (brand: Brand) => {
    setDeletingBrand(brand)
    setDeleteModalOpen(true)
  }

  const handleConfirmSuspend = () => {
    // TODO: Call API to suspend brand
    setSuspendModalOpen(false)
    setSuspendingBrand(undefined)
  }

  const handleConfirmDelete = () => {
    // TODO: Call API to delete brand
    setDeleteModalOpen(false)
    setDeletingBrand(undefined)
  }

  function RowActions({ brand }: { brand: Brand }) {
    return (
      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
        <Button
          asChild
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`View ${brand.name}`}
        >
          <Link to="/brands/$brandId" params={{ brandId: brand.id }}>
            <Eye aria-hidden className="size-4" />
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Edit ${brand.name}`}
          onClick={() => handleEditBrand(brand)}
        >
          <Edit2 aria-hidden className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Suspend ${brand.name}`}
          onClick={() => handleSuspendBrand(brand)}
        >
          <Pause aria-hidden className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete ${brand.name}`}
          onClick={() => handleDeleteBrand(brand)}
        >
          <Trash2 aria-hidden className="size-4 text-destructive" />
        </Button>
      </div>
    )
  }

  const columns: Array<ColumnDef<Brand>> = [
    {
      accessorKey: 'name',
      header: 'Brand',
      cell: ({ row }) => <BrandName name={row.original.name} />,
    },
    {
      accessorKey: 'shortcode',
      header: 'Shortcode',
      cell: ({ row }) => <ShortcodeBadge shortcode={row.original.shortcode} />,
    },
    {
      accessorKey: 'totalBudget',
      header: 'Total Budget',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.totalBudget)}
        </span>
      ),
    },
    {
      accessorKey: 'totalSpend',
      header: 'Total Spend',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNgn(row.original.totalSpend)}
        </span>
      ),
    },
    {
      accessorKey: 'totalConversions',
      header: 'Total Conversions',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.totalConversions}</span>
      ),
    },
    {
      accessorKey: 'avgCpc',
      header: 'Avg. CPC',
      cell: ({ row }) => (
        <span className="tabular-nums">{formatNgn(row.original.avgCpc)}</span>
      ),
    },
    {
      accessorKey: 'campaignsRun',
      header: 'Campaigns Run',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.campaignsRun}</span>
      ),
    },
    {
      accessorKey: 'cyclesRun',
      header: 'Cycles Run',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.cyclesRun}</span>
      ),
    },
    {
      accessorKey: 'humansEngaged',
      header: 'Humans Engaged',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.humansEngaged}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => <RowActions brand={row.original} />,
    },
  ]

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const data = useMemo(() => [...brands], [brands])

  const table = useReactTable({
    data,
    columns,
    state: { columnVisibility, columnFilters, pagination },
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => row.id,
  })

  const csvRows = useMemo(
    () =>
      data.map((brand) => ({
        Brand: brand.name,
        Shortcode: brand.shortcode,
        'Total Budget (NGN)': brand.totalBudget,
        'Total Spend (NGN)': brand.totalSpend,
        'Total Conversions': brand.totalConversions,
        'Avg. CPC (NGN)': brand.avgCpc,
        'Campaigns Run': brand.campaignsRun,
        'Cycles Run': brand.cyclesRun,
        'Humans Engaged': brand.humansEngaged,
      })),
    [data],
  )

  return (
    <div className="space-y-6">
      <PageTitle title="Brands" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="heading-lg">Brands</h1>
        <Button asChild>
          <Link to="/brands/new">
            <Plus aria-hidden className="size-4" />
            Add Brand
          </Link>
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricTile
          label="Budget Available"
          value={formatNgn(budgetAvailable)}
        />
        <MetricTile label="Budget Spend" value={formatNgn(totalSpend)} />
        <MetricTile label="Active Brands" value={activeBrands.toString()} />
        <MetricTile
          label="Avg. Campaigns per Brand"
          value={avgCampaignsPerBrand.toFixed(1)}
        />
      </div>

      {/* Filter */}
      <div className="flex justify-end">
        <DateRangeFilter
          value={dateFilter}
          onChange={(next) => setDateFilter(next as any)}
        />
      </div>

      {/* Table or Empty State */}
      {brands.length === 0 ? (
        <EmptyState
          icon={Plus}
          heading="No brands yet"
          body="Create your first brand to get started."
          action={
            <Button asChild>
              <Link to="/brands/new">Add Brand</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-end gap-2">
              <ColumnVisibilityToggle table={table} />
              <ExportCsvButton rows={csvRows} filename="brands.csv" />
            </div>
            <div className="overflow-x-auto">
              <DataTable table={table} emptyMessage="No brands yet." />
            </div>
            <TablePagination table={table} />
          </div>
        </>
      )}

      {/* Modals */}
      <EditBrandModal
        open={showEditBrandModal}
        brand={
          editingBrand || {
            id: '',
            name: '',
            shortcode: '',
            industry: '',
            primaryContactName: '',
          }
        }
        onClose={() => setShowEditBrandModal(false)}
        onSave={async (data) => {
          // TODO: Call API to update brand
          // const response = await fetch(`/api/brands/${editingBrand?.id}`, {
          //   method: 'PATCH',
          //   headers: { 'Content-Type': 'application/json' },
          //   body: JSON.stringify(data),
          // })
          // Handle response and update state
          console.log('Brand update:', data)
        }}
      />

      <ConfirmModal
        open={suspendModalOpen}
        title="Suspend Brand"
        description={`Are you sure you want to suspend "${suspendingBrand?.name}"? This action can be reversed.`}
        confirmLabel="Suspend"
        onClose={() => setSuspendModalOpen(false)}
        onConfirm={handleConfirmSuspend}
      />

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Brand"
        description={`Are you sure you want to delete "${deletingBrand?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

function BrandsIndexPage() {
  return (
    <RoleGuard allowedRoles={ADMIN_ROLES}>
      <BrandsIndexPageContent />
    </RoleGuard>
  )
}

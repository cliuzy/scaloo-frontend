import { useMemo, useState } from 'react'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type {
  ColumnFiltersState,
  PaginationState,
  VisibilityState,
} from '@tanstack/react-table'

import type { Campaign } from '#/data/campaigns'
import DataTable from '#/components/tables/data-table'
import ColumnVisibilityToggle from '#/components/tables/column-visibility-toggle'
import ExportCsvButton from '#/components/tables/export-csv-button'
import TablePagination from '#/components/tables/table-pagination'
import { makeCampaignColumns } from '#/components/tables/campaigns/columns'
import type { CampaignRowActions } from '#/components/tables/campaigns/columns'
import CampaignDetailSheet from '#/components/tables/campaigns/campaign-detail-sheet'

export interface CampaignsTableProps {
  campaigns: ReadonlyArray<Campaign>
  actions: CampaignRowActions
}

export default function CampaignsTable({
  campaigns,
  actions,
}: CampaignsTableProps) {
  const columns = useMemo(() => makeCampaignColumns(), [])
  const [selected, setSelected] = useState<Campaign | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const data = useMemo(() => [...campaigns], [campaigns])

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
      data.map((campaign) => ({
        'Campaign ID': campaign.id,
        Campaign: campaign.name,
        Brand: campaign.brand,
        Pipeline: campaign.pipelineType,
        Cycles: campaign.cycleCount,
        'Start date': campaign.startDate,
        'End date': campaign.endDate,
        Humans: campaign.humans,
        'Total budget (NGN)': campaign.totalBudget,
        'Total spend (NGN)': campaign.totalSpend,
        'CTR (%)': campaign.ctr,
        'Target CPA (NGN)': campaign.targetCpa,
        'Max CPA (NGN)': campaign.maxCpa,
        'Avg performance (%)': campaign.avgPerformance,
        Status: campaign.status,
      })),
    [data],
  )

  const handleRowClick = (campaign: Campaign) => {
    setSelected(campaign)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <ColumnVisibilityToggle table={table} />
        <ExportCsvButton rows={csvRows} filename="campaigns.csv" />
      </div>
      <div className="overflow-x-auto">
        <DataTable
          table={table}
          emptyMessage="No campaigns match your filters."
          onRowClick={handleRowClick}
        />
      </div>
      <TablePagination table={table} />

      <CampaignDetailSheet
        campaign={selected}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        actions={actions}
      />
    </div>
  )
}

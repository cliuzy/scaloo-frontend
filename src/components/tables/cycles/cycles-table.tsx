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

import type { Cycle } from '#/data/cycles'
import DataTable from '#/components/tables/data-table'
import ColumnVisibilityToggle from '#/components/tables/column-visibility-toggle'
import ExportCsvButton from '#/components/tables/export-csv-button'
import TablePagination from '#/components/tables/table-pagination'
import { makeCycleColumns } from '#/components/tables/cycles/columns'
import type { CycleRowActions } from '#/components/tables/cycles/columns'
import CycleDetailSheet from '#/components/tables/cycles/cycle-detail-sheet'

export interface CyclesTableProps {
  cycles: ReadonlyArray<Cycle>
  actions: CycleRowActions
}

export default function CyclesTable({ cycles, actions }: CyclesTableProps) {
  const columns = useMemo(() => makeCycleColumns(), [])
  const [selected, setSelected] = useState<Cycle | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const data = useMemo(() => [...cycles], [cycles])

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
      data.map((cycle) => ({
        'Cycle ID': cycle.id,
        Campaign: cycle.campaignName,
        Brand: cycle.brand,
        'Cycle no.': cycle.cycleNo,
        'Length (days)': cycle.cycleLength,
        'Start date': cycle.startDate,
        'End date': cycle.endDate,
        Humans: cycle.humans,
        'Total budget (NGN)': cycle.totalBudget,
        'Total spend (NGN)': cycle.totalSpend,
        'Target CPA (NGN)': cycle.targetCpa,
        'Max CPA (NGN)': cycle.maxCpa,
        'Avg CPA (NGN)': cycle.avgCpa,
        'CTR (%)': cycle.ctr,
        'Avg performance (%)': cycle.avgPerformance,
        Status: cycle.status,
      })),
    [data],
  )

  const handleRowClick = (cycle: Cycle) => {
    setSelected(cycle)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <ColumnVisibilityToggle table={table} />
        <ExportCsvButton rows={csvRows} filename="cycles.csv" />
      </div>
      <div className="overflow-x-auto">
        <DataTable
          table={table}
          emptyMessage="No cycles match your filters."
          onRowClick={handleRowClick}
        />
      </div>
      <TablePagination table={table} />

      <CycleDetailSheet
        cycle={selected}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        actions={actions}
      />
    </div>
  )
}

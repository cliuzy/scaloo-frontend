import { flexRender } from '@tanstack/react-table'
import type { Table as TableInstance } from '@tanstack/react-table'

import { cn } from '#/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'

export interface DataTableProps<TData> {
  table: TableInstance<TData>
  emptyMessage?: string
  // When provided, each row becomes clickable (and keyboard-activatable) and
  // calls back with the row's data. Clicks that originate from an interactive
  // child (link, button, menu item, input) are ignored so in-row controls
  // keep working.
  onRowClick?: (row: TData) => void
}

const INTERACTIVE_SELECTOR = 'a,button,input,select,textarea,[role="menuitem"]'

export default function DataTable<TData>({
  table,
  emptyMessage = 'No results found.',
  onRowClick,
}: DataTableProps<TData>) {
  const rows = table.getRowModel().rows
  const clickable = Boolean(onRowClick)

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <Table>
        <TableHeader className="bg-muted">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} className="px-4 py-3 font-semibold">
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn('group/row', clickable && 'cursor-pointer')}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={
                  onRowClick
                    ? (event) => {
                        if (
                          (event.target as HTMLElement).closest(
                            INTERACTIVE_SELECTOR,
                          )
                        ) {
                          return
                        }
                        onRowClick(row.original)
                      }
                    : undefined
                }
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.target !== event.currentTarget) return
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onRowClick(row.original)
                        }
                      }
                    : undefined
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={table.getAllColumns().length}
                className="h-24 text-center text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

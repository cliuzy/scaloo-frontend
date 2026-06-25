import { Download } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { exportToCsv } from '#/lib/utils'

export interface ExportCsvButtonProps {
  rows: Array<Record<string, unknown>>
  filename: string
}

export default function ExportCsvButton({
  rows,
  filename,
}: ExportCsvButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => exportToCsv(rows, filename)}
    >
      <Download aria-hidden="true" className="size-4" />
      CSV
    </Button>
  )
}

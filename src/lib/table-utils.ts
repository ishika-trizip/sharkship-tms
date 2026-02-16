import { ColumnDef } from "@tanstack/react-table"
import { ColumnConfig } from "@/types/data-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

/**
 * Convert backend column config to TanStack Table columns
 * Automatically filters out invisible columns (backend controlled)
 */
export function createColumnsFromConfig<TData>(
  columnConfigs: ColumnConfig<TData>[],
  options?: {
    onEdit?: (row: TData) => void
    onDelete?: (row: TData) => void
    onView?: (row: TData) => void
    permissions?: any
    customActions?: any[]
  }
): ColumnDef<TData>[] {
  // Filter only visible columns (backend access control)
  const visibleColumns = columnConfigs.filter((col) => col.visible)

  // Convert to TanStack column format
  const columns: ColumnDef<TData>[] = visibleColumns.map((config) => {
    const column: ColumnDef<TData> = {
      id: config.id,
      accessorKey: config.accessorKey as any,
      header: ({ column }) => (
        <DataTableColumnHeader
          header={{ column }}
          title={config.header}
          enableSorting={config.sortable !== false}
          enableFilter={config.filterable !== false}
        />
      ),
      cell: ({ row }) => {
        const value = row.getValue(config.accessorKey) as any

        // Custom cell renderer if provided
        if (config.cell) {
          return config.cell(row.original)
        }

        // Default renderers based on type
        return renderCellByType(value, config.type)
      },
      enableSorting: config.sortable !== false,
      enableHiding: true,
      size: config.width || 150,
      minSize: config.minWidth || 50,
      maxSize: config.maxWidth || 500,
    }

    return column
  })

  // Add actions column if any action is provided
  if (options?.onEdit || options?.onDelete || options?.onView) {
    columns.push({
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions
          row={row.original}
          permissions={options.permissions}
          onEdit={options.onEdit}
          onDelete={options.onDelete}
          onView={options.onView}
          customActions={options.customActions}
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 50,
    } as ColumnDef<TData>)
  }

  return columns
}

/**
 * Render cell value based on column type
 */
function renderCellByType(value: any, type?: string): React.ReactNode {
  if (value === null || value === undefined) {
    return <span className="text-muted-foreground">—</span>
  }

  switch (type) {
    case "date":
      try {
        return format(new Date(value), "MMM dd, yyyy")
      } catch {
        return value
      }

    case "boolean":
      return (
        <Badge variant={value ? "default" : "secondary"}>
          {value ? "Yes" : "No"}
        </Badge>
      )

    case "number":
      return <span className="font-mono">{value.toLocaleString()}</span>

    case "select":
      return <Badge variant="outline">{value}</Badge>

    case "text":
    default:
      return <span>{value}</span>
  }
}

/**
 * Export table data to CSV
 */
export function exportToCSV<TData>(
  data: TData[],
  columns: ColumnConfig<TData>[],
  filename: string = "export.csv"
) {
  // Get visible columns only
  const visibleColumns = columns.filter((col) => col.visible)

  // Create CSV header
  const header = visibleColumns.map((col) => col.header).join(",")

  // Create CSV rows
  const rows = data.map((row) => {
    return visibleColumns
      .map((col) => {
        const value = (row as any)[col.accessorKey]
        // Escape commas and quotes
        return `"${String(value).replace(/"/g, '""')}"`
      })
      .join(",")
  })

  // Combine header and rows
  const csv = [header, ...rows].join("\n")

  // Download
  const blob = new Blob([csv], { type: "text/csv" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

/**
 * Get table state from localStorage
 */
export function getTableState(tableId: string) {
  const state = localStorage.getItem(`table-state-${tableId}`)
  return state ? JSON.parse(state) : null
}

/**
 * Save table state to localStorage
 */
export function saveTableState(tableId: string, state: any) {
  localStorage.setItem(`table-state-${tableId}`, JSON.stringify(state))
}

import { ColumnDef } from "@tanstack/react-table"

/**
 * Column configuration from backend
 */
export type ColumnConfig<TData = any> = {
  id: string
  header: string
  accessorKey: string
  visible: boolean          // Backend controlled
  sortable?: boolean
  filterable?: boolean
  resizable?: boolean
  width?: number
  minWidth?: number
  maxWidth?: number
  type?: "text" | "number" | "date" | "select" | "boolean"
  options?: string[]        // For select type
  cell?: (row: TData) => React.ReactNode
}

/**
 * Table permissions from backend
 */
export type TablePermissions = {
  canCreate?: boolean
  canUpdate?: boolean
  canDelete?: boolean
  canExport?: boolean
  canImport?: boolean
  canView?: boolean
}

/**
 * API Response structure
 */
export type DataTableResponse<TData = any> = {
  data: TData[]
  columns: ColumnConfig<TData>[]
  permissions: TablePermissions
  pagination?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

/**
 * DataTable Props
 */
export type DataTableProps<TData = any> = {
  data: TData[]
  columns: ColumnDef<TData>[]
  permissions?: TablePermissions
  enableSelection?: boolean
  enableColumnResizing?: boolean
  enableColumnReordering?: boolean
  enableColumnFilters?: boolean
  enableGlobalFilter?: boolean
  enablePagination?: boolean
  pageSize?: number
  onRowClick?: (row: TData) => void
  onEdit?: (row: TData) => void
  onDelete?: (row: TData) => void
  onView?: (row: TData) => void
  onRefresh?: () => void
  onCreate?: () => void
  onExport?: () => void
  onImport?: () => void
  loading?: boolean
}

/**
 * Row Action Props
 */
export type DataTableRowActionsProps<TData> = {
  row: TData
  permissions?: TablePermissions
  onEdit?: (row: TData) => void
  onDelete?: (row: TData) => void
  onView?: (row: TData) => void
  customActions?: Array<{
    label: string
    icon?: React.ReactNode
    onClick: (row: TData) => void
    show?: (row: TData) => boolean
  }>
}

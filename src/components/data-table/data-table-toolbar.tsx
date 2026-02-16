"use client"

import { Table } from "@tanstack/react-table"
import { X, Plus, RefreshCw, Download, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTableViewOptions } from "./data-table-view-options"
import { TablePermissions } from "@/types/data-table"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  globalFilter?: string
  onGlobalFilterChange?: (value: string) => void
  enableGlobalFilter?: boolean
  selectedRowsCount?: number
  permissions?: TablePermissions
  onRefresh?: () => void
  onCreate?: () => void
  onExport?: () => void
  onImport?: () => void
}

export function DataTableToolbar<TData>({
  table,
  globalFilter,
  onGlobalFilterChange,
  enableGlobalFilter = true,
  selectedRowsCount = 0,
  permissions = {},
  onRefresh,
  onCreate,
  onExport,
  onImport,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0 || globalFilter

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Search + filters + selected count */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {enableGlobalFilter && (
          <Input
            placeholder="Search all columns..."
            value={globalFilter ?? ""}
            onChange={(event) => onGlobalFilterChange?.(event.target.value)}
            className="h-8 min-w-[120px] flex-1 sm:w-[150px] sm:flex-initial lg:w-[250px]"
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => {
              table.resetColumnFilters()
              onGlobalFilterChange?.("")
            }}
            className="h-8 shrink-0 px-2 lg:px-3"
          >
            Reset
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
        {selectedRowsCount > 0 && (
          <span className="text-muted-foreground shrink-0 text-sm">
            {selectedRowsCount} row(s) selected
          </span>
        )}
      </div>

      {/* Action buttons – wrap on small screens, icon-only on xs to save space */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="h-8 shrink-0 px-2 sm:px-3"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        )}
        {permissions.canExport && onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="h-8 shrink-0 px-2 sm:px-3"
            title="Export"
          >
            <Download className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        )}
        {permissions.canImport && onImport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onImport}
            className="h-8 shrink-0 px-2 sm:px-3"
            title="Import"
          >
            <Upload className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Import</span>
          </Button>
        )}
        {permissions.canCreate && onCreate && (
          <Button
            size="sm"
            onClick={onCreate}
            className="h-8 shrink-0 px-2 sm:px-3"
            title="New"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">New</span>
          </Button>
        )}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  )
}

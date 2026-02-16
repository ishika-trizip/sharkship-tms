"use client"

import { Table } from "@tanstack/react-table"
import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>
}

export function DataTableViewOptions<TData>({
  table,
}: DataTableViewOptionsProps<TData>) {
  const columns = table
    .getAllColumns()
    .filter(
      (column) =>
        typeof column.accessorFn !== "undefined" && column.getCanHide()
    )

  const getColumnLabel = (column: (typeof columns)[number]) => {
    const header = column.columnDef.header
    if (typeof header === "string") return header
    return column.id.replace(/_/g, " ")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="ml-auto h-8 gap-1">
          Toggle Columns
          <ChevronDown className="size-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[200px] max-h-[min(320px,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto scrollbar-hide rounded-lg p-1"
      >
        <DropdownMenuLabel className="px-2 py-2 text-sm font-medium">
          Toggle columns
        </DropdownMenuLabel>
        <div className="border-t border-border mt-1 pt-1">
          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              className="py-2 pr-2 cursor-pointer rounded-sm"
              checked={column.getIsVisible()}
              onCheckedChange={(value) => column.toggleVisibility(!!value)}
            >
              {getColumnLabel(column)}
            </DropdownMenuCheckboxItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

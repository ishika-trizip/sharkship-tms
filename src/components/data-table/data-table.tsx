"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  ColumnOrderState,
  ColumnSizingState,
  ColumnPinningState,
} from "@tanstack/react-table"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DataTableToolbar } from "./data-table-toolbar"
import { DataTablePagination } from "./data-table-pagination"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTableProps } from "@/types/data-table"
import { Skeleton } from "@/components/ui/skeleton"

export function DataTable<TData>({
  data,
  columns,
  permissions = {},
  enableSelection = false,
  enableColumnResizing = true,
  enableColumnReordering = true,
  enableColumnFilters = true,
  enableGlobalFilter = true,
  enablePagination = true,
  pageSize = 10,
  onRowClick,
  onEdit,
  onDelete,
  onView,
  onRefresh,
  onCreate,
  onExport,
  onImport,
  loading = false,
}: DataTableProps<TData>) {
  const hasActionsColumn = React.useMemo(
    () => columns.some((col) => col.id === "actions"),
    [columns]
  )
  // Table state
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnOrder, setColumnOrder] = React.useState<ColumnOrderState>(() => {
    const base = columns.map((col) => col.id as string)
    return enableSelection ? ["select", ...base] : base
  })
  const unpinnedOrderRef = React.useRef<string[]>(
    columns.map((col) => col.id as string).filter((id) => id !== "select")
  )
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>({})
  const [columnPinning, setColumnPinning] = React.useState<ColumnPinningState>(() => ({
    left: [],
    right: hasActionsColumn ? ["actions"] : [],
  }))

  const normalizePinning = React.useCallback(
    (state: ColumnPinningState) => {
      const left = (state.left ?? []).filter((id) => id !== "actions" && id !== "select")
      let right = (state.right ?? []).filter((id) => id !== "actions")
      if (hasActionsColumn) {
        right = [...right, "actions"]
      }
      return { left, right }
    },
    [hasActionsColumn]
  )

  const handleColumnPinningChange = React.useCallback(
    (updater: ColumnPinningState | ((old: ColumnPinningState) => ColumnPinningState)) => {
      setColumnPinning((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater
        const normalized = normalizePinning(next)

        setColumnOrder((order) => {
          const left = normalized.left ?? []
          const right = normalized.right ?? []
          const withoutPinned = unpinnedOrderRef.current.filter(
            (id) => !left.includes(id) && !right.includes(id)
          )
          const base = enableSelection ? ["select", ...left, ...withoutPinned] : [...left, ...withoutPinned]
          const rightOrdered = right.filter((id) => id !== "actions")
          const rightWithActions = hasActionsColumn ? [...rightOrdered, "actions"] : rightOrdered
          return [...base, ...rightWithActions]
        })

        return normalized
      })
    },
    [enableSelection, hasActionsColumn, normalizePinning]
  )

  // Add selection column if enabled
  const tableColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    const cols: ColumnDef<TData>[] = enableSelection
      ? [
          {
            id: "select",
            header: ({ table }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                  }
                  onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                  aria-label="Select all"
                />
                <span className="text-xs text-muted-foreground">Select</span>
              </div>
            ),
            cell: ({ row }) => (
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
              />
            ),
            enableSorting: false,
            enableHiding: false,
            enableResizing: false,
            size: 90,
            meta: {}
          },
        ]
      : []

    return [...cols, ...columns]
  }, [columns, enableSelection])

  // Initialize table
  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
      columnOrder,
      columnSizing,
      columnPinning,
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
    enableRowSelection: enableSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onColumnOrderChange: (updater) => {
      setColumnOrder((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater
        const left = columnPinning.left ?? []
        const right = columnPinning.right ?? []
        const withoutPinned = next.filter(
          (id) => id !== "select" && !left.includes(id) && !right.includes(id)
        )
        unpinnedOrderRef.current = withoutPinned
        if (!enableSelection) return next
        const withoutSelect = next.filter((id) => id !== "select")
        return ["select", ...withoutSelect]
      })
    },
    onColumnSizingChange: setColumnSizing,
    onColumnPinningChange: handleColumnPinningChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    enableColumnResizing,
    enableColumnPinning: true,
    columnResizeMode: "onChange",
  })

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  )

  // Handle column reorder
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setColumnOrder((order) => {
        const oldIndex = order.indexOf(active.id as string)
        const newIndex = order.indexOf(over.id as string)
        return arrayMove(order, oldIndex, newIndex)
      })
    }
  }

  // Get selected rows
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original)

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <DataTableToolbar
        table={table}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        enableGlobalFilter={enableGlobalFilter}
        selectedRowsCount={selectedRows.length}
        permissions={permissions}
        onRefresh={onRefresh}
        onCreate={onCreate}
        onExport={onExport}
        onImport={onImport}
      />

      {/* Table */}
       <div className="rounded-md border max-h-[600px] overflow-auto scrollbar-hide">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  <SortableContext
                    items={columnOrder}
                    strategy={horizontalListSortingStrategy}
                  >
                    {headerGroup.headers.map((header) => {
                      const pinned = header.column.getIsPinned()
                      const stickyClass = pinned
                        ? "sticky z-30 bg-background"
                        : ""
                      const stickyStyle =
                        pinned === "left"
                          ? { left: header.column.getStart("left") }
                          : pinned === "right"
                          ? { right: header.column.getAfter("right") }
                          : undefined
                      
                      const isResizable =
                        enableColumnResizing &&
                        header.column.getCanResize() &&
                        header.column.id !== "actions"

                      return (
                      <TableHead
                        key={header.id}
                        className={`${stickyClass} ${isResizable ? "pr-4" : ""}`}
                        style={{
                          width: header.getSize(),
                          ...stickyStyle,
                        }}
                      >
                        {header.isPlaceholder ? null : header.column.id === "select" ? (
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )
                        ) : (
                          <DataTableColumnHeader
                            header={header}
                            title={
                              typeof header.column.columnDef.header === "string"
                                ? header.column.columnDef.header
                                : header.id
                            }
                            enableSorting={header.column.getCanSort()}
                            enableFilter={enableColumnFilters && header.column.getCanFilter()}
                            enableReorder={enableColumnReordering}
                            enablePinning={
                              header.column.id !== "actions" && header.column.id !== "select"
                            }
                          />
                        )}
                        {/* Column Resizer */}
                        {enableColumnResizing && header.column.getCanResize() && (
                          <div
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none bg-border hover:bg-primary ${
                              header.column.getIsResizing() ? "bg-primary" : ""
                            }`}
                          />
                        )}
                      </TableHead>
                    )
                    })}
                  </SortableContext>
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                // Loading skeleton
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {tableColumns.map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    onClick={() => onRowClick?.(row.original)}
                    className={onRowClick ? "cursor-pointer" : ""}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const pinned = cell.column.getIsPinned()
                      const stickyClass = pinned
                        ? "sticky z-20 bg-background"
                        : ""
                      const stickyStyle =
                        pinned === "left"
                          ? { left: cell.column.getStart("left") }
                          : pinned === "right"
                          ? { right: cell.column.getAfter("right") }
                          : undefined
                      
                      return (
                      <TableCell
                        key={cell.id}
                        className={stickyClass}
                        style={{
                          width: cell.column.getSize(),
                          ...stickyStyle,
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      {/* Pagination */}
      {enablePagination && <DataTablePagination table={table} />}
    </div>
  )
}

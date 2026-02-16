"use client"

import * as React from "react"
import { Column } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown, GripVertical, Pin, PinOff } from "lucide-react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  header: any
  title: string
  enableSorting?: boolean
  enableFilter?: boolean
  enableReorder?: boolean
  enablePinning?: boolean
}

export function DataTableColumnHeader<TData, TValue>({
  header,
  title,
  className,
  enableSorting = true,
  enableFilter = true,
  enableReorder = true,
  enablePinning = true,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const column = header.column
  const [filterValue, setFilterValue] = React.useState<string>(
    (column.getFilterValue() as string) ?? ""
  )

  // Drag and drop setup
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: header.id,
    disabled: !enableReorder,
  })

  // Omit aria-describedby to avoid SSR hydration mismatch (dnd-kit generates
  // different IDs on server vs client - see https://github.com/clauderic/dnd-kit/issues/1103)
  const { "aria-describedby": _ariaDescribedBy, ...sortableAttributes } = attributes

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  if (!enableSorting && !enableFilter) {
    return <div className={cn(className)}>{title}</div>
  }

  const isSorted = column.getIsSorted()
  const isPinned = column.getIsPinned()

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center space-x-1",
        isDragging && "opacity-50",
        className
      )}
    >
      {/* Drag Handle */}
      {enableReorder && (
        <div {...sortableAttributes} {...listeners} className="cursor-move">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      {/* Column Header with Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8 data-[state=open]:bg-accent"
          >
            <span>{title}</span>
           
            {enableSorting && (
              <>
                {isSorted === "desc" ? (
                  <ArrowDown className="ml-0 h-1 w-1" />
                ) : isSorted === "asc" ? (
                  <ArrowUp className="ml-0 h-1 w-1" />
                ) : (
                  <ArrowUpDown className="ml-0 h-1 w-1" />
                )}
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {/* Sorting Options */}
          {enableSorting && (
            <>
              <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
                <ArrowUp className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Asc
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
                <ArrowDown className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Desc
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}

          {/* Pin/Unpin */}
          {enablePinning && (
            <>
              <DropdownMenuItem onClick={() => column.pin("left")}>
                <Pin className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Pin left
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.pin("right")}>
                <Pin className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Pin right
              </DropdownMenuItem>
              {isPinned && (
                <DropdownMenuItem onClick={() => column.pin(false)}>
                  <PinOff className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                  Unpin
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
            </>
          )}

          {/* Hide Column */}
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
            Hide column
          </DropdownMenuItem>

          {/* Column Filter */}
          {enableFilter && (
            <>
              <DropdownMenuSeparator />
              <div className="p-2">
                <Input
                  placeholder={`Filter ${title}...`}
                  value={filterValue}
                  onChange={(e) => {
                    setFilterValue(e.target.value)
                    column.setFilterValue(e.target.value)
                  }}
                  className="h-8"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

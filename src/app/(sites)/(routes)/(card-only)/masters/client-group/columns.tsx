"use client"

import { ColumnDef } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { Badge } from "@/components/ui/badge"
import { ClientGroup } from "@/actions/client-group/get-client-groups"
import { QueryStatus } from "@/constants"
import { formatDateForDisplay, areDatesEqual } from "@/lib/date-utils"

export type ClientGroupRowActions = {
  onView?: (row: ClientGroup) => void
  onEdit?: (row: ClientGroup) => void
  onDelete?: (row: ClientGroup) => void
}

export type ClientGroupTablePermissions = {
  canView: boolean
  canUpdate: boolean
  canDelete: boolean
}

export function getClientGroupColumns({
  onView,
  onEdit,
  onDelete,
  permissions,
}: {
  onView?: (row: ClientGroup) => void
  onEdit?: (row: ClientGroup) => void
  onDelete?: (row: ClientGroup) => void
  permissions: ClientGroupTablePermissions
}): ColumnDef<ClientGroup>[] {
  return [
    // ID column removed from display - kept in data for internal logic (row.original.id)
    {
      accessorKey: "groupCode",
      id: "groupCode",
      header: "Group Code",
      cell: ({ row }) => <div className="font-mono font-medium">{row.getValue("groupCode")}</div>,
      size: 150,
    },
    {
      accessorKey: "groupName",
      id: "groupName",
      header: "Group Name",
      cell: ({ row }) => <div className="font-medium">{(row.getValue("groupName") as string).toUpperCase()}</div>,
      size: 250,
    },
    {
      accessorKey: "status",
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const statusColors = {
          [QueryStatus.ACTIVE]: "bg-green-100 text-green-800 hover:bg-green-100",
          [QueryStatus.INACTIVE]: "bg-gray-100 text-gray-800 hover:bg-gray-100",
          [QueryStatus.BLOCKED]: "bg-red-100 text-red-800 hover:bg-red-100",
        }
        return (
          <Badge
            variant="secondary"
            className={statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800"}
          >
            {status}
          </Badge>
        )
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
      },
      size: 120,
    },
    {
      accessorKey: "created_at",
      id: "created_at",
      header: "Created At",
      cell: ({ row }) => {
        const date = row.getValue("created_at") as string | Date
        const formatted = formatDateForDisplay(date)
        return (
          <div className={formatted === "-" ? "text-muted-foreground" : "text-sm"}>
            {formatted}
          </div>
        )
      },
      size: 180,
    },
    {
      accessorKey: "created_by",
      id: "created_by",
      header: "Created By",
      cell: ({ row }) => {
        const value = row.getValue("created_by") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "updated_at",
      id: "updated_at",
      header: "Updated At",
      cell: ({ row }) => {
        const updatedAt = row.getValue("updated_at") as string | Date
        const createdAt = row.getValue("created_at") as string | Date
    
        // Show "-" if updated_at equals created_at (never been updated)
        if (areDatesEqual(updatedAt, createdAt)) {
          return <div className="text-muted-foreground">-</div>
        }
    
        const formatted = formatDateForDisplay(updatedAt)
        return (
          <div className={formatted === "-" ? "text-muted-foreground" : "text-sm"}>
            {formatted}
          </div>
        )
      },
      size: 180,
    },
    {
      accessorKey: "updated_by",
      id: "updated_by",
      header: "Updated By",
      cell: ({ row }) => {
        const value = row.getValue("updated_by") as string

        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "deleted_at",
      id: "deleted_at",
      header: "Deleted At",
      cell: ({ row }) => {
        const date = row.getValue("deleted_at") as string | Date
        const formatted = formatDateForDisplay(date)
        return (
          <div className={formatted === "-" ? "text-muted-foreground" : "text-sm"}>
            {formatted}
          </div>
        )
      },
      size: 180,
    },
    {
      accessorKey: "deleted_by",
      id: "deleted_by",
      header: "Deleted By",
      cell: ({ row }) => {
        const value = row.getValue("deleted_by") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "delete_reason",
      id: "delete_reason",
      header: "Delete Reason",
      cell: ({ row }) => {
        const value = row.getValue("delete_reason") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 180,
    },
    {
      accessorKey: "is_active",
      id: "is_active",
      header: "Active",
      cell: ({ row }) => {
        const isActive = row.getValue("is_active")
        return (
          <Badge
            variant="secondary"
            className={isActive ? "bg-blue-100 text-blue-800 hover:bg-blue-100" : "bg-red-100 text-red-800 hover:bg-red-100"}
          >
            {isActive ? "Yes" : "No"}
          </Badge>
        )
      },
      size: 120,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions
          row={row.original}
          permissions={permissions}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
      meta: {
        sticky: "right",
        stickyOffset: "0px"
      },
      size: 80,
    },
  ]
}

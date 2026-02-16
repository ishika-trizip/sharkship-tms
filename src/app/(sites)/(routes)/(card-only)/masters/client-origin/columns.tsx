"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { ClientOrigin } from "@/actions/client-origin/get-client-origins"
import { QueryStatus } from "@/constants"
import { formatDateForDisplay } from "@/lib/date-utils"

export type ClientOriginRowActions = {
  onView?: (row: ClientOrigin) => void
  onEdit?: (row: ClientOrigin) => void
  onDelete?: (row: ClientOrigin) => void
}

export type ClientOriginTablePermissions = {
  canView: boolean
  canUpdate: boolean
  canDelete: boolean
}

export function getClientOriginColumns({
  onView,
  onEdit,
  onDelete,
  permissions,
}: {
  onView?: (row: ClientOrigin) => void
  onEdit?: (row: ClientOrigin) => void
  onDelete?: (row: ClientOrigin) => void
  permissions: ClientOriginTablePermissions
}): ColumnDef<ClientOrigin>[] {
  return [
    {
      accessorKey: "id",
      id: "id",
      header: "ID",
      cell: ({ row }) => (
        <div className="text-xs text-muted-foreground">{row.getValue("id")}</div>
      ),
      size: 60,
    },
    {
      accessorKey: "clientOriginCode",
      id: "clientOriginCode",
      header: "Origin Code",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("clientOriginCode") as string}</div>
      ),
      size: 140,
    },
    {
      accessorKey: "clientGroup",
      id: "clientGroup",
      header: "Client Group",
      cell: ({ row }) => {
        const value = row.getValue("clientGroup") as string | null
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 200,
    },
    {
      accessorKey: "clientName",
      id: "clientName",
      header: "Client Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("clientName") as string}</div>
      ),
      size: 220,
    },
    {
      accessorKey: "originName",
      id: "originName",
      header: "Origin Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("originName") as string}</div>
      ),
      size: 220,
    },
    {
      accessorKey: "clientIndustries",
      id: "clientIndustries",
      header: "Material Types",
      cell: ({ row }) => {
        const value = row.getValue("clientIndustries") as string
        return (
          <div className="text-sm text-muted-foreground truncate max-w-[220px]">
            {value || "-"}
          </div>
        )
      },
      size: 220,
    },
    {
      accessorKey: "originBranches",
      id: "originBranches",
      header: "Origin Branches",
      cell: ({ row }) => {
        const value = row.getValue("originBranches") as string
        return (
          <div className="text-sm text-muted-foreground truncate max-w-[220px]">
            {value || "-"}
          </div>
        )
      },
      size: 220,
    },
    {
      accessorKey: "primaryPhoneNo",
      id: "primaryPhoneNo",
      header: "Primary Phone",
      cell: ({ row }) => {
        const value = row.getValue("primaryPhoneNo") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "secondaryPhoneNo",
      id: "secondaryPhoneNo",
      header: "Secondary Phone",
      cell: ({ row }) => {
        const value = row.getValue("secondaryPhoneNo") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "email",
      id: "email",
      header: "Email",
      cell: ({ row }) => {
        const value = row.getValue("email") as string
        return (
          <div className="text-sm text-muted-foreground truncate max-w-[220px]">
            {value || "-"}
          </div>
        )
      },
      size: 220,
    },
    {
      accessorKey: "registeredAddress",
      id: "registeredAddress",
      header: "Registered Address",
      cell: ({ row }) => {
        const value = row.getValue("registeredAddress") as string
        return (
          <div className="text-xs text-muted-foreground truncate max-w-[260px]">
            {value || "-"}
          </div>
        )
      },
      size: 260,
    },
    {
      accessorKey: "city",
      id: "city",
      header: "City",
      cell: ({ row }) => {
        const value = row.getValue("city") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 140,
    },
    {
      accessorKey: "state",
      id: "state",
      header: "State",
      cell: ({ row }) => {
        const value = row.getValue("state") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 140,
    },
    {
      accessorKey: "pincode",
      id: "pincode",
      header: "Pincode",
      cell: ({ row }) => {
        const value = row.getValue("pincode") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 110,
    },
    {
      accessorKey: "googlePlaceId",
      id: "googlePlaceId",
      header: "Google Place ID",
      cell: ({ row }) => {
        const value = row.getValue("googlePlaceId") as string
        return (
          <div className="text-xs text-muted-foreground truncate max-w-[220px]">
            {value || "-"}
          </div>
        )
      },
      size: 220,
    },
    {
      accessorKey: "latitude",
      id: "latitude",
      header: "Lat",
      cell: ({ row }) => {
        const value = row.getValue("latitude") as number
        return <div className="text-xs text-muted-foreground">{value ?? "-"}</div>
      },
      size: 110,
    },
    {
      accessorKey: "longitude",
      id: "longitude",
      header: "Lng",
      cell: ({ row }) => {
        const value = row.getValue("longitude") as number
        return <div className="text-xs text-muted-foreground">{value ?? "-"}</div>
      },
      size: 110,
    },
    {
      accessorKey: "billingType",
      id: "billingType",
      header: "Billing Type",
      cell: ({ row }) => {
        const value = row.getValue("billingType") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 140,
    },
    {
      accessorKey: "rateType",
      id: "rateType",
      header: "Rate Type",
      cell: ({ row }) => {
        const value = row.getValue("rateType") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 120,
    },
    {
      accessorKey: "geoVerified",
      id: "geoVerified",
      header: "Geo Verified",
      cell: ({ row }) => {
        const value = row.getValue("geoVerified") as boolean
        return (
          <Badge
            variant="secondary"
            className={
              value ? "bg-blue-100 text-blue-800 hover:bg-blue-100" : "bg-gray-100 text-gray-800"
            }
          >
            {value ? "Yes" : "No"}
          </Badge>
        )
      },
      size: 110,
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
            className={
              statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800"
            }
          >
            {status}
          </Badge>
        )
      },
      size: 120,
    },
    {
      accessorKey: "kam",
      id: "kam",
      header: "KAM",
      cell: ({ row }) => {
        const value = row.getValue("kam") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "bdManager",
      id: "bdManager",
      header: "BD Manager",
      cell: ({ row }) => {
        const value = row.getValue("bdManager") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
    {
      accessorKey: "opsManager",
      id: "opsManager",
      header: "Ops Manager",
      cell: ({ row }) => {
        const value = row.getValue("opsManager") as string
        return <div className="text-sm text-muted-foreground">{value || "-"}</div>
      },
      size: 150,
    },
     // Audit / soft delete
     {
      accessorKey: "is_active",
      id: "is_active",
      header: "Active",
      cell: ({ row }) => {
        const isActive = row.getValue("is_active")
        return (
          <Badge
            variant="secondary"
            className={
              isActive
                ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                : "bg-red-100 text-red-800 hover:bg-red-100"
            }
          >
            {isActive ? "Yes" : "No"}
          </Badge>
        )
      },
      size: 90,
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
        const date = row.getValue("updated_at") as string | Date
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
        return (
          <div className="text-xs text-muted-foreground truncate max-w-[260px]">
            {value || "-"}
          </div>
        )
      },
      size: 220,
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
        stickyOffset: "0px",
      },
      size: 80,
    },
  ]
}

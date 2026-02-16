"use client"

import { ColumnDef } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { Badge } from "@/components/ui/badge"

export type Enquiry = {
  id: string
  enquiryNo: string
  customerName: string
  companyName: string
  email: string
  phone: string
  enquiryType: string
  status: "new" | "in-progress" | "quoted" | "converted" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  createdDate: string
  assignedTo?: string
}

export const enquiryColumns: ColumnDef<Enquiry>[] = [
  {
    accessorKey: "enquiryNo",
    id: "enquiryNo",
    header: "Enquiry No",
    cell: ({ row }) => <div className="font-mono font-medium">{row.getValue("enquiryNo")}</div>,
  },
  {
    accessorKey: "customerName",
    id: "customerName",
    header: "Customer Name",
    cell: ({ row }) => <div className="font-medium">{row.getValue("customerName")}</div>,
  },
  {
    accessorKey: "companyName",
    id: "companyName",
    header: "Company Name",
    cell: ({ row }) => <div>{row.getValue("companyName")}</div>,
  },
  {
    accessorKey: "email",
    id: "email",
    header: "Email",
    cell: ({ row }) => <div className="text-muted-foreground">{row.getValue("email")}</div>,
  },
  {
    accessorKey: "phone",
    id: "phone",
    header: "Phone",
    cell: ({ row }) => <div>{row.getValue("phone")}</div>,
  },
  {
    accessorKey: "enquiryType",
    id: "enquiryType",
    header: "Enquiry Type",
    cell: ({ row }) => <div>{row.getValue("enquiryType")}</div>,
  },
  {
    accessorKey: "priority",
    id: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const priority = row.getValue("priority") as string
      const priorityColors = {
        low: "bg-gray-100 text-gray-800 hover:bg-gray-100",
        medium: "bg-blue-100 text-blue-800 hover:bg-blue-100",
        high: "bg-orange-100 text-orange-800 hover:bg-orange-100",
        urgent: "bg-red-100 text-red-800 hover:bg-red-100",
      }
      return (
        <Badge
          variant="secondary"
          className={priorityColors[priority as keyof typeof priorityColors]}
        >
          {priority}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "status",
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      const statusColors = {
        new: "bg-purple-100 text-purple-800 hover:bg-purple-100",
        "in-progress": "bg-blue-100 text-blue-800 hover:bg-blue-100",
        quoted: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
        converted: "bg-green-100 text-green-800 hover:bg-green-100",
        closed: "bg-gray-100 text-gray-800 hover:bg-gray-100",
      }
      return (
        <Badge
          variant="secondary"
          className={statusColors[status as keyof typeof statusColors]}
        >
          {status}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "createdDate",
    id: "createdDate",
    header: "Created Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdDate"))
      return <div>{date.toLocaleDateString()}</div>
    },
  },
  {
    accessorKey: "assignedTo",
    id: "assignedTo",
    header: "Assigned To",
    cell: ({ row }) => <div>{row.getValue("assignedTo") || "Unassigned"}</div>,
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DataTableRowActions
        row={row.original}
        permissions={{
          canUpdate: true,
          canDelete: true,
          canView: true,
        }}
        onView={() => console.log("View", row.original)}
        onEdit={() => console.log("Edit", row.original)}
        onDelete={() => console.log("Delete", row.original)}
      />
    ),
    meta: {
      sticky: "right",
      stickyOffset: "0px"
    }
  },
]

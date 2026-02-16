"use client"

import { ColumnDef } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { Badge } from "@/components/ui/badge"

export type CustomerKYC = {
  id: string
  customerName: string
  companyName: string
  email: string
  phone: string
  kycStatus: "pending" | "approved" | "rejected" | "in-review"
  documentType: string
  submittedDate: string
  reviewedBy?: string
}

export const customerKycColumns: ColumnDef<CustomerKYC>[] = [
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
    accessorKey: "documentType",
    id: "documentType",
    header: "Document Type",
    cell: ({ row }) => <div>{row.getValue("documentType")}</div>,
  },
  {
    accessorKey: "kycStatus",
    id: "kycStatus",
    header: "KYC Status",
    cell: ({ row }) => {
      const status = row.getValue("kycStatus") as string
      const statusColors = {
        pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
        approved: "bg-green-100 text-green-800 hover:bg-green-100",
        rejected: "bg-red-100 text-red-800 hover:bg-red-100",
        "in-review": "bg-blue-100 text-blue-800 hover:bg-blue-100",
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
    accessorKey: "submittedDate",
    id: "submittedDate",
    header: "Submitted Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("submittedDate"))
      return <div>{date.toLocaleDateString()}</div>
    },
  },
  {
    accessorKey: "reviewedBy",
    id: "reviewedBy",
    header: "Reviewed By",
    cell: ({ row }) => <div>{row.getValue("reviewedBy") || "-"}</div>,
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

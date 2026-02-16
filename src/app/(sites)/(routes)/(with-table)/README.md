# Reusable DataTable Pattern

This guide shows how to create tables for any section using the existing DataTable component.

## Quick Start

For any new table page (e.g., Rate Confirmation, Traffic pages, etc.), follow these 3 steps:

### Step 1: Create Column Definitions (`columns.tsx`)

```tsx
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import { Badge } from "@/components/ui/badge"

// Define your data type
export type YourDataType = {
  id: string
  fieldName: string
  // ... add your fields
}

// Define columns
export const yourColumns: ColumnDef<YourDataType>[] = [
  {
    accessorKey: "fieldName",
    id: "fieldName",
    header: "Field Name",
    cell: ({ row }) => <div>{row.getValue("fieldName")}</div>,
  },
  // Add more columns...
  
  // Actions column (always last)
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
  },
]
```

### Step 2: Create Page Component (`page.tsx`)

```tsx
"use client"

import { DataTable } from "@/components/data-table/data-table"
import { yourColumns, YourDataType } from "./columns"

// Mock data (replace with API call later)
const mockData: YourDataType[] = [
  // ... your data
]

export default function YourPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Your Page Title</h2>
      </div>
      
      <DataTable
        data={mockData}
        columns={yourColumns}
        enableSelection={true}
        enableColumnResizing={true}
        enableColumnReordering={true}
        enableGlobalFilter={true}
        enablePagination={true}
        pageSize={10}
        permissions={{
          canCreate: true,
          canUpdate: true,
          canDelete: true,
          canExport: true,
          canView: true,
        }}
        onCreate={() => console.log("Create")}
        onExport={() => console.log("Export")}
        onRefresh={() => console.log("Refresh")}
      />
    </div>
  )
}
```

### Step 3: Replace Mock Data with API Calls (Future)

When backend is ready, replace mock data with:

```tsx
"use client"

import { useState, useEffect } from "react"

export default function YourPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetch("/api/your-endpoint")
      .then(res => res.json())
      .then(data => {
        setData(data)
        setLoading(false)
      })
  }, [])
  
  return (
    <div className="space-y-4">
      <DataTable
        data={data}
        columns={yourColumns}
        loading={loading}
        // ... other props
      />
    </div>
  )
}
```

## Examples

- **Customer KYC**: `sales/customer-kyc/` - Shows status badges, date formatting
- **Enquiry**: `sales/enquiry/` - Shows priority badges, multiple status types

## DataTable Features

The DataTable component includes:

- ✅ Column sorting (click headers)
- ✅ Column filtering (individual columns)
- ✅ Global search (search across all columns)
- ✅ Column visibility toggle
- ✅ Column resizing (drag column borders)
- ✅ Column reordering (drag & drop headers)
- ✅ Row selection (checkboxes)
- ✅ Pagination
- ✅ Row actions (view, edit, delete)
- ✅ Export functionality
- ✅ Create new record button
- ✅ Refresh data button
- ✅ Loading states
- ✅ Preferences saved to localStorage

## Customization

### Badge Colors

```tsx
const statusColors = {
  active: "bg-green-100 text-green-800 hover:bg-green-100",
  inactive: "bg-gray-100 text-gray-800 hover:bg-gray-100",
  // Add custom colors
}
```

### Custom Cell Rendering

```tsx
{
  accessorKey: "amount",
  header: "Amount",
  cell: ({ row }) => {
    const amount = parseFloat(row.getValue("amount"))
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
    return <div className="font-medium">{formatted}</div>
  },
}
```

### Permission-based Actions

```tsx
permissions={{
  canCreate: session?.user?.permissions.includes("CREATE"),
  canUpdate: session?.user?.permissions.includes("UPDATE"),
  canDelete: session?.user?.permissions.includes("DELETE"),
  canExport: session?.user?.permissions.includes("EXPORT"),
}}
```

## Folder Structure

```
your-page/
├── page.tsx         # Main page component
└── columns.tsx      # Column definitions
```

That's it! The DataTable handles all the complex functionality automatically.

"use client"

import { useMemo, useCallback, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { DataTable } from "@/components/data-table/data-table"
import { getClientGroupColumns } from "../columns"
import { ClientGroupForm } from "./client-group-form"
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog"
import { ImportDialog } from "./import-dialog"
import { useMasterForm } from "@/hooks/use-master-form"
import { toast } from "sonner"
import { getClientGroups, ClientGroup } from "@/actions/client-group/get-client-groups"

type ClientGroupTableProps = {
  initialData?: ClientGroup[]
  initialColumns?: string[]
  permissions: {
    canView: boolean
    canCreate: boolean
    canUpdate: boolean
    canDelete: boolean
    canExport: boolean
    canImport: boolean
  }
}

export function ClientGroupTable({ initialData = [], initialColumns = [], permissions }: ClientGroupTableProps) {
  const masterForm = useMasterForm<ClientGroup>()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedRowForDelete, setSelectedRowForDelete] = useState<ClientGroup | null>(null)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { data: response, isLoading, error, refetch } = useQuery({
    queryKey: ["client-groups"],
    queryFn: getClientGroups,
    initialData:
      initialData.length > 0
        ? {
            success: true,
            message: "Initial data",
            data: initialData,
            count: initialData.length,
          }
        : undefined,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  })

  const data = response?.data || []

  if (error && !isLoading) {
    toast.error(error instanceof Error ? error.message : "Failed to fetch client groups")
  }

  const rowPermissions = useMemo(
    () => ({
      canView: permissions.canView,
      canUpdate: permissions.canUpdate,
      canDelete: permissions.canDelete,
    }),
    [permissions.canView, permissions.canUpdate, permissions.canDelete]
  )

  const handleDeleteRow = useCallback((row: ClientGroup) => {
    setSelectedRowForDelete(row)
    setDeleteDialogOpen(true)
  }, [])

  const allColumns = useMemo(
    () =>
      getClientGroupColumns({
        onEdit: masterForm.openEdit,
        onView: masterForm.openView,
        onDelete: handleDeleteRow,
        permissions: rowPermissions,
      }),
    [rowPermissions, handleDeleteRow]
  )

  const visibleColumns = useMemo(() => {
    const allowedKeys = initialColumns
    return allColumns.filter((col) => {
      if (col.id === "actions") return true
      if (allowedKeys.length === 0) return false
      const accessorKey = (col as { accessorKey?: string }).accessorKey
      return accessorKey ? allowedKeys.includes(accessorKey) : false
    })
  }, [allColumns, initialColumns])

  // Extract visible column keys from data (for form permissions)
  const visibleColumnKeys = useMemo(() => {
    return initialColumns
  }, [initialColumns])

  const handleRefresh = async () => {
    toast.loading("Fetching latest data...")
    try {
      await refetch()
      toast.success("Data refreshed successfully")
    } catch {
      toast.error("Failed to refresh data")
    }
  }

  return (
    <>
      <DataTable
        data={data}
        columns={visibleColumns}
        loading={isLoading}
        enableSelection={true}
        enableColumnResizing={true}
        enableColumnReordering={true}
        enableGlobalFilter={true}
        enablePagination={true}
        pageSize={10}
        permissions={permissions}
        onCreate={masterForm.openCreate}
        onExport={
          permissions.canExport
            ? () => toast.info("Export functionality will be implemented soon")
            : undefined
        }
        onImport={
          permissions.canImport
            ? () => setImportDialogOpen(true)
            : undefined
        }
        onRefresh={handleRefresh}
      />

      <ClientGroupForm
        open={masterForm.open}
        onOpenChange={(open) => !open && masterForm.close()}
        mode={masterForm.mode}
        initialData={masterForm.data}
        onClose={masterForm.close}
        visibleColumns={visibleColumnKeys}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        clientGroup={selectedRowForDelete}
      />

      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onSuccess={refetch}
      />
    </>
  )
}

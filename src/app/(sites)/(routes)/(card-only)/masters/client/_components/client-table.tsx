"use client"

import { useMemo, useEffect, useState, useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { DataTable } from "@/components/data-table/data-table"
import { getClientColumns, type ClientTablePermissions } from "../columns"
import { useMasterForm } from "@/hooks/use-master-form"
import { toast } from "sonner"
import { getClients, type Client } from "@/actions/client/get-clients"
import { ClientForm } from "./client-form"
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog"
import { ImportDialog } from "./import-dialog"

type ClientTableProps = {
  initialData?: Client[]
  initialColumns?: string[]
  initialCount?: number
  permissions: {
    canView: boolean
    canCreate: boolean
    canUpdate: boolean
    canDelete: boolean
    canExport: boolean
    canImport: boolean
  }
}

export function ClientTable({
  initialData = [],
  initialColumns = [],
  initialCount,
  permissions,
}: ClientTableProps) {
  const masterForm = useMasterForm<Client>()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedRowForDelete, setSelectedRowForDelete] = useState<Client | null>(null)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const hasServerData = initialData.length > 0

  // When there's no server data, only enable the query after mount so we don't get
  // "state update on unmounted component" when getClients() resolves (Strict Mode / empty table).
  const [enableFetch, setEnableFetch] = useState(hasServerData)
  useEffect(() => {
    if (!hasServerData) setEnableFetch(true)
  }, [hasServerData])

  const { data: response, isLoading, error, refetch } = useQuery({
    queryKey: ["clients"],
    queryFn: getClients,
    enabled: enableFetch,
    initialData: hasServerData
      ? {
          success: true,
          message: "Initial data",
          data: initialData,
          count: initialCount ?? initialData.length,
        }
      : undefined,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: !hasServerData,
  })

  const data = response?.data || []

  // Use columns from API (from response or from initial props)
  // const apiColumns = response?.columns ?? initialColumns

  useEffect(() => {
    if (error && !isLoading) {
      toast.error(
        error instanceof Error ? error.message : "Failed to fetch clients"
      )
    }
  }, [error, isLoading])
  

  const rowPermissions: ClientTablePermissions = useMemo(
    () => ({
      canView: permissions.canView,
      canUpdate: permissions.canUpdate,
      canDelete: permissions.canDelete,
    }),
    [permissions.canView, permissions.canUpdate, permissions.canDelete]
  )

  const handleDeleteRow = useCallback((row: Client) => {
    setSelectedRowForDelete(row)
    setDeleteDialogOpen(true)
  }, [])

  const allColumns = useMemo(
    () =>
      getClientColumns({
        onEdit: masterForm.openEdit,
        onView: masterForm.openView,
        onDelete: handleDeleteRow,
        permissions: rowPermissions,
      }),
    [rowPermissions, handleDeleteRow, masterForm.openEdit, masterForm.openView]
  )

  // Show only columns returned by API; always include "actions"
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
    try {
      toast.loading("Fetching latest data...")
      await refetch()
      toast.dismiss()
      toast.success("Data refreshed successfully")
    } catch {
      toast.dismiss()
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
        onCreate={permissions.canCreate ? masterForm.openCreate : undefined}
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


      {masterForm.open && (
        <ClientForm
          open={masterForm.open}
          onOpenChange={(open) => !open && masterForm.close()}
          mode={masterForm.mode}
          initialData={masterForm.data}
          clientId={masterForm.mode === "edit" ? masterForm.data?.id : undefined}
          onClose={masterForm.close}
          visibleColumns={visibleColumnKeys}
        />
      )}

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        client={selectedRowForDelete}
      />

      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onSuccess={refetch}
      />
    </>
  )
}


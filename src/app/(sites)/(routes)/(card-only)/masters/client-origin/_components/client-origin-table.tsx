"use client"

import { useMemo, useEffect, useState, useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { DataTable } from "@/components/data-table/data-table"
import { getClientOriginColumns, type ClientOriginTablePermissions } from "../columns"
import { useMasterForm } from "@/hooks/use-master-form"
import { toast } from "sonner"
import { getClientOrigins, type ClientOrigin } from "@/actions/client-origin/get-client-origins"
import { ClientOriginForm } from "./client-origin-form"
import { ImportDialog } from "./import-dialog"

type ClientOriginTableProps = {
  initialData?: ClientOrigin[]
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

export function ClientOriginTable({
  initialData = [],
  initialColumns = [],
  initialCount,
  permissions,
}: ClientOriginTableProps) {
  const masterForm = useMasterForm<ClientOrigin>()
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const hasServerData = initialData.length > 0

  const [enableFetch, setEnableFetch] = useState(hasServerData)
  useEffect(() => {
    if (!hasServerData) setEnableFetch(true)
  }, [hasServerData])

  const { data: response, isLoading, error, refetch } = useQuery({
    queryKey: ["client-origins"],
    queryFn: getClientOrigins,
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

  useEffect(() => {
    if (error && !isLoading) {
      toast.error(
        error instanceof Error ? error.message : "Failed to fetch client origins"
      )
    }
  }, [error, isLoading])

  const rowPermissions: ClientOriginTablePermissions = useMemo(
    () => ({
      canView: permissions.canView,
      canUpdate: permissions.canUpdate,
      canDelete: permissions.canDelete,
    }),
    [permissions.canView, permissions.canUpdate, permissions.canDelete]
  )

  const handleDeleteRow = useCallback((_row: ClientOrigin) => {
    toast.info("Delete will be implemented with form")
  }, [])

  const allColumns = useMemo(
    () =>
      getClientOriginColumns({
        onEdit: masterForm.openEdit,
        onView: masterForm.openView,
        onDelete: handleDeleteRow,
        permissions: rowPermissions,
      }),
    [rowPermissions, handleDeleteRow, masterForm.openEdit, masterForm.openView]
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

  const visibleColumnKeys = useMemo(() => initialColumns, [initialColumns])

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
      <ClientOriginForm
        open={masterForm.open}
        onOpenChange={(o) => !o && masterForm.close()}
        onClose={masterForm.close}
        visibleColumns={visibleColumnKeys}
      />
    )}

    <ImportDialog
      open={importDialogOpen}
      onOpenChange={setImportDialogOpen}
      onSuccess={refetch}
    />
    </>
  )
}

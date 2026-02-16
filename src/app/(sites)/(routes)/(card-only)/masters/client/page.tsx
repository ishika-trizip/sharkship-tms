import { auth } from "auth"
import { getClients } from "@/actions/client/get-clients"
import {
  canCreate,
  canUpdate,
  canDelete,
  canExport,
  canImport,
  canRead,
  DepartmentCode,
  PageCode,
} from "@/lib/permissions"
import { ClientTable } from "./_components/client-table"

export default async function ClientMasterPage() {

  const session = await auth()

  // Server-side data fetch for initial render
  const result = await getClients()
  const initialColumns = result.columns ?? []


  const permissions = {
    canView: canRead(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
    canCreate: canCreate(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
    canUpdate: canUpdate(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
    canDelete: canDelete(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
    canExport: canExport(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
    canImport: canImport(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_MASTER,
      session?.user?.isAdmin
    ),
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Client Master</h2>
          <p className="text-muted-foreground">
            Manage your clients, their contact, and address details
          </p>
        </div>
      </div>

      <ClientTable
        initialData={result.data}
        initialColumns={initialColumns}
        initialCount={result.count}
        permissions={permissions}
      />
    </div>
  )
}


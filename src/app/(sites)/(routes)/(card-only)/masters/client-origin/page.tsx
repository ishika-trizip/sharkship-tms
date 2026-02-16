import { auth } from "auth"
import { getClientOrigins } from "@/actions/client-origin/get-client-origins"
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
import { ClientOriginTable } from "./_components/client-origin-table"

export default async function ClientOriginMasterPage() {
  const session = await auth()

  const result = await getClientOrigins()
  const initialColumns = result.columns ?? []

  const permissions = {
    canView: canRead(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
    canCreate: canCreate(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
    canUpdate: canUpdate(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
    canDelete: canDelete(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
    canExport: canExport(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
    canImport: canImport(
      session?.user?.accessControlMap,
      DepartmentCode.MASTER,
      PageCode.CLIENT_ORIGIN_MASTER,
      session?.user?.isAdmin
    ),
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Client Origin Master</h2>
          <p className="text-muted-foreground">
            Manage client origins, branches, and contact details
          </p>
        </div>
      </div>

      <ClientOriginTable
        initialData={result.data}
        initialColumns={initialColumns}
        initialCount={result.count}
        permissions={permissions}
      />
    </div>
  )
}

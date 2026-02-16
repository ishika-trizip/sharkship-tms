import { auth } from "auth"
import { getClientGroups } from "@/actions/client-group/get-client-groups"
import { ClientGroupTable } from "./_components/client-group-table"
import { 
  canCreate, 
  canUpdate, 
  canDelete, 
  canExport,
  canImport,
  canRead,
  DepartmentCode,
  PageCode 
} from "@/lib/permissions"

export default async function ClientGroupMasterPage() {
  // Get session for permissions
  const session = await auth()
  
  // Server-side data fetching using session auth
  const result = await getClientGroups()

  // Get user permissions for CLIENT_GROUP_MASTER page
  const permissions = {
    canView: canRead(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canCreate: canCreate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canUpdate: canUpdate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canDelete: canDelete(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canExport: canExport(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canImport: canImport(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
  }

  const initialColumns = result.columns ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Client Group Master</h2>
          <p className="text-muted-foreground">
            Manage your client groups and their configurations
          </p>
        </div>
      </div>
      
      {/* Client component with React Query for caching and refetching */}
      <ClientGroupTable 
        initialData={result.data} 
        initialColumns={initialColumns}
        permissions={permissions}
      />
    </div>
  )
}

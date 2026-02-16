"use client"

import {
  DeleteConfirmationDialog as SharedDeleteConfirmationDialog,
  type SoftDeleteEntity,
} from "@/components/delete-confirmation-dialog"
import { deleteClientGroup } from "@/actions/client-group/delete-client-group"
import type { ClientGroup } from "@/actions/client-group/get-client-groups"

type DeleteConfirmationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  clientGroup: ClientGroup | null
}

function toEntity(g: ClientGroup | null): SoftDeleteEntity | null {
  if (!g || g.id == null) return null
  return {
    id: g.id,
    name: g.groupName ?? "",
    code: g.groupCode ?? "",
  }
}

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  clientGroup,
}: DeleteConfirmationDialogProps) {
  return (
    <SharedDeleteConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      entity={toEntity(clientGroup)}
      title="Delete Client Group"
      entityLabel="client group"
      onDelete={(id, reason) => deleteClientGroup(id, { delete_reason: reason })}
      queryKeyToInvalidate={["client-groups"]}
      successMessage="Client group deleted successfully"
      errorMessage="Failed to delete client group"
    />
  )
}

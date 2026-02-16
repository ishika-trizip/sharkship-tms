"use client"

import {
  DeleteConfirmationDialog as SharedDeleteConfirmationDialog,
  type SoftDeleteEntity,
} from "@/components/delete-confirmation-dialog"
import { deleteClient } from "@/actions/client/delete-client"
import type { Client } from "@/actions/client/get-clients"

type DeleteConfirmationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: Client | null
}

function toEntity(c: Client | null): SoftDeleteEntity | null {
  if (!c || c.id == null) return null
  return {
    id: c.id,
    name: c.clientName ?? "",
    code: c.clientCode ?? "",
  }
}

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  client,
}: DeleteConfirmationDialogProps) {
  return (
    <SharedDeleteConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      entity={toEntity(client)}
      title="Delete Client"
      entityLabel="client"
      onDelete={(id, reason) => deleteClient(id, { delete_reason: reason })}
      queryKeyToInvalidate={["clients"]}
      successMessage="Client deleted successfully"
      errorMessage="Failed to delete client"
    />
  )
}

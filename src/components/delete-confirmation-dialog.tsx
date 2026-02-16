"use client"

import { useState, useEffect } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

export type SoftDeleteEntity = {
  id: number
  name: string
  code: string
}

export type DeleteConfirmationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Entity to delete (id, name, code). null when closed. */
  entity: SoftDeleteEntity | null
  /** Dialog title, e.g. "Delete Client Group" */
  title: string
  /** Entity label for description, e.g. "client group" */
  entityLabel: string
  /** Callback that performs the delete. Returns { success, message, errorCode? }. */
  onDelete: (id: number, reason: string) => Promise<{
    success: boolean
    message: string
    errorCode?: string
  }>
  /** Query key to invalidate on success, e.g. ["client-groups"] or ["clients"] */
  queryKeyToInvalidate: string[]
  /** Fallback success toast message */
  successMessage?: string
  /** Fallback error toast message */
  errorMessage?: string
}

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  entity,
  title,
  entityLabel,
  onDelete,
  queryKeyToInvalidate,
  successMessage = "Deleted successfully",
  errorMessage = "Failed to delete",
}: DeleteConfirmationDialogProps) {
  const queryClient = useQueryClient()
  const [deleteReason, setDeleteReason] = useState("")

  useEffect(() => {
    if (!open) setDeleteReason("")
  }, [open])

  const deleteMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      onDelete(id, reason),
    onSuccess: (result) => {
      if (result.success) {
        toast.success(result.message || successMessage)
        queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
        onOpenChange(false)
        setDeleteReason("")
      } else {
        toast.error(result.message || errorMessage)
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : errorMessage)
    },
  })

  const handleDelete = () => {
    if (!entity || !deleteReason.trim()) return
    deleteMutation.mutate({ id: entity.id, reason: deleteReason.trim() })
  }

  const isDeleting = deleteMutation.isPending
  const isReasonValid = deleteReason.trim().length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{entity?.name}</strong> (Code: <strong>{entity?.code}</strong>)?
            <br />
            <br />
            This action will soft delete the {entityLabel}. It can be restored later if needed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          <Label htmlFor="delete-reason">
            Delete Reason <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="delete-reason"
            placeholder="Enter reason for deletion..."
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value.toUpperCase())}
            disabled={isDeleting}
            rows={3}
            className="resize-none"
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting || !isReasonValid}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

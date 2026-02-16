"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { clientGroupSchema, type ClientGroupFormValues } from "../schema"
import { createClientGroup } from "@/actions/client-group/create-client-group"
import {
  updateClientGroup,
  type UpdateClientGroupInput,
} from "@/actions/client-group/update-client-group"
import type { ClientGroup } from "@/actions/client-group/get-client-groups"
import type { MasterFormMode } from "@/hooks/use-master-form"
import { ToggleStatus } from "@/constants"
import { GoogleAutocompleteInput } from "@/components/google/google-autocomplete"

type ClientGroupFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: MasterFormMode
  initialData: ClientGroup | null
  onClose: () => void
  visibleColumns?: string[]
}

const defaultValues: ClientGroupFormValues = {
  groupCode: "",
  groupName: "",
  status: ToggleStatus.ACTIVE,
  addressSearch: "",
  city: "",
  state: "",
  pincode: "",
  country: "",
}

export function ClientGroupForm({
  open,
  onOpenChange,
  mode,
  initialData,
  onClose,
  visibleColumns = [],
}: ClientGroupFormProps) {
  const isEdit = mode === "edit"
  const queryClient = useQueryClient()

  const showGroupCode =
    isEdit && (visibleColumns.length === 0 || visibleColumns.includes("groupCode"))
  const showStatus =
    isEdit && (visibleColumns.length === 0 || visibleColumns.includes("status"))
  const showGroupName =
    visibleColumns.length === 0 || visibleColumns.includes("groupName")

  const form = useForm<ClientGroupFormValues>({
    resolver: zodResolver(clientGroupSchema),
    defaultValues,
  })
console.log("inside client group form")
  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        form.reset({
          groupCode: initialData.groupCode ?? "",
          groupName: initialData.groupName ?? "",
          status:
            initialData.status === ToggleStatus.ACTIVE ||
            initialData.status === ToggleStatus.INACTIVE
              ? initialData.status
              : ToggleStatus.ACTIVE,
          addressSearch: "",
          city: "",
          state: "",
          pincode: "",
          country: "",
        })
      } else {
        form.reset({
          groupCode: undefined,
          groupName: "",
          status: undefined,
          addressSearch: "",
          city: "",
          state: "",
          pincode: "",
          country: "",
        })
      }
    }
  }, [open, initialData, isEdit, form])

  const createMutation = useMutation({
    mutationFn: createClientGroup,
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Client group created successfully")
        queryClient.invalidateQueries({ queryKey: ["client-groups"] })
        onClose()
        onOpenChange(false)
      } else {
        toast.error(result.message)
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to create")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateClientGroupInput }) =>
      updateClientGroup(id, data),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Client group updated successfully")
        queryClient.invalidateQueries({ queryKey: ["client-groups"] })
        onClose()
        onOpenChange(false)
      } else {
        toast.error(result.message)
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update")
    },
  })

  const onSubmit = (values: ClientGroupFormValues) => {
    if (mode === "create") {
      createMutation.mutate({
        groupName: values.groupName,
      })
    } else if (mode === "edit" && initialData && initialData.id != null) {
      updateMutation.mutate({
        id: initialData.id,
        data: {
          groupName: values.groupName,
          status: values.status ?? ToggleStatus.ACTIVE,
        },
      })
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg flex flex-col"
      >
        <SheetHeader>
          <SheetTitle>
            {mode === "create" ? "Create Client Group" : "Edit Client Group"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col flex-1 gap-6 mt-6"
            >
              <div className="space-y-6">
                {showGroupCode && (
                  <FormField
                    control={form.control}
                    name="groupCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Group Code</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. CG001"
                            maxLength={20}
                            disabled
                            readOnly
                            className="cursor-not-allowed"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {showGroupName && (
                  <FormField
                    control={form.control}
                    name="groupName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Group Name <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Tata Group"
                            {...field}
                            onChange={(e) =>
                              field.onChange(e.target.value.toUpperCase())
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {showStatus && (
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Status <span className="text-destructive">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={ToggleStatus.ACTIVE}>Active</SelectItem>
                            <SelectItem value={ToggleStatus.INACTIVE}>Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Address via Google Autocomplete */}
                <div className="space-y-3 border-t pt-4">
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    Address (Phase-1 – Google Autocomplete)
                  </h3>

                  <FormField
                    control={form.control}
                    name="addressSearch"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Search Address</FormLabel>
                        <FormControl>
                          <GoogleAutocompleteInput
                            value={field.value || ""}
                            onChange={field.onChange}
                            onAddressSelect={(addr) => {
                              if (addr.city)
                                form.setValue("city", addr.city, { shouldDirty: true })
                              if (addr.state)
                                form.setValue("state", addr.state, { shouldDirty: true })
                              if (addr.pincode)
                                form.setValue("pincode", addr.pincode, {
                                  shouldDirty: true,
                                })
                              if (addr.country)
                                form.setValue("country", addr.country, {
                                  shouldDirty: true,
                                })
                            }}
                            placeholder="Type area / city… e.g. Hinjewadi Pune"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Auto-filled from Google, editable"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Auto-filled from Google, editable"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pincode</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Auto-filled from Google, editable"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Auto-filled from Google, editable"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <SheetFooter className="mt-auto gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onClose()
                    onOpenChange(false)
                  }}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !form.formState.isDirty}
                >
                  {isSubmitting
                    ? "Saving..."
                    : isEdit
                      ? "Update"
                      : "Create"}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  )
}


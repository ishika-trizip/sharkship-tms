"use client"

import { useEffect, useState } from "react"
import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
import {
  clientSchema,
  type ClientFormValues,
  CREDIT_PERIOD_OPTIONS,
  mapClientFormToCreateInput,
  mapClientFormToUpdateInput,
} from "../schema"
import { createClient } from "@/actions/client/create-client"
import { updateClient } from "@/actions/client/update-client"
import { getClientForEdit } from "@/actions/client/get-client-for-edit"
import type { MasterFormMode } from "@/hooks/use-master-form"
import { BillingOn, BillingType, QueryStatus } from "@/constants"
import { GoogleAutocompleteInput } from "@/components/google/google-autocomplete"
import { getClientGroupsDropdown } from "@/actions/client-group/get-client-groups-dropdown"
import { getIndustryTypesDropdown } from "@/actions/industry-type/get-industry-types-dropdown"
import { MultiSelect } from "@/components/ui/multi-select"
import { FormSectionCard } from "@/components/common/form-section-card"
import { PanField, GSTField } from "@/components/generic/form-fields"

type ClientFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: MasterFormMode
  initialData: unknown | null
  clientId?: number
  onClose: () => void
  visibleColumns?: string[]
}

const defaultValues: ClientFormValues = {
  clientCode: "",
  clientName: "",
  clientGroupId: undefined,
  industryTypeIds: undefined,
  primaryPhoneNo: "",
  secondaryPhoneNo: "",
  email: "",
  registeredAddress: "",
  city: "",
  state: "",
  pincode: "",
  googlePlaceId: "",
  latitude: undefined,
  longitude: undefined,
  pan: "",
  gst: "",
  billingType: undefined,
  billingOn: undefined,
  creditPeriod: 0,
  status: QueryStatus.ACTIVE,
}

export function ClientForm({
  open,
  onOpenChange,
  mode,
  clientId,
  onClose,
  visibleColumns = [],
}: ClientFormProps) {
  const isEdit = mode === "edit"
  const queryClient = useQueryClient()
  // true when: PAN is empty (nothing to verify) OR PAN is verified
  const [panVerificationStatus, setPanVerificationStatus] = useState<
    "VALID" | null
  >(null)
  const [gstVerificationStatus, setGstVerificationStatus] = useState<
    "VALID" | null
  >(null)

  const showClientCode =
    isEdit && (visibleColumns.length === 0 || visibleColumns.includes("clientCode"))
  const showStatus =
    isEdit && (visibleColumns.length === 0 || visibleColumns.includes("status"))

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues,
  })

  const panValue = form.watch("pan") as string | undefined
  const panVerified =
    !panValue?.trim() || panVerificationStatus === "VALID"
  const gstValue = form.watch("gst") as string | undefined
  const gstVerified =
    !gstValue?.trim() || gstVerificationStatus === "VALID"

  const { data: clientForEditData, isLoading: isLoadingClient } = useQuery({
    queryKey: ["client-for-edit", clientId],
    queryFn: () => {
      if (!clientId) throw new Error("clientId is required")
      return getClientForEdit(clientId)
    },
    enabled: isEdit && open && !!clientId,
    staleTime: 0,
  })

  const clientData = isEdit ? (clientForEditData?.data ?? null) : null

  const { data: clientGroupsData } = useQuery({
    queryKey: ["client-groups-dropdown"],
    queryFn: getClientGroupsDropdown,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  })

  const clientGroupOptions = React.useMemo(
    () => clientGroupsData?.data ?? [],
    [clientGroupsData?.data]
  )

  const { data: industryTypesData } = useQuery({
    queryKey: ["industry-types-dropdown"],
    queryFn: getIndustryTypesDropdown,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  })

  const industryTypeOptions = React.useMemo(() => {
    if (!industryTypesData || !Array.isArray(industryTypesData)) return []
    return industryTypesData.map((it: { label: string; value: number }) => ({
      label: it.label,
      value: it.value,
    }))
  }, [industryTypesData])

  useEffect(() => {
    if (open) {
      if (isEdit && clientId && isLoadingClient) return
      if (isEdit && clientData) {
        const industryTypeIds =
          (clientData as { industryTypeIds?: number[] }).industryTypeIds ??
          (clientData.clientIndustries
            ? (clientData.clientIndustries as string)
                .split(", ")
                .map((name) => {
                  const option = industryTypeOptions.find(
                    (opt: { label: string; value: number }) => opt.label === name.trim()
                  )
                  return option?.value
                })
                .filter((id): id is number => id !== undefined)
            : [])

        let clientGroupId: number | undefined
        const clientGroupValue = (clientData as { clientGroup?: { id: number; groupName?: string } | string }).clientGroup
        if (clientGroupValue) {
          if (
            typeof clientGroupValue === "object" &&
            clientGroupValue !== null &&
            "id" in clientGroupValue
          ) {
            clientGroupId = clientGroupValue.id
          } else if (typeof clientGroupValue === "string") {
            clientGroupId = clientGroupOptions.find(
              (cg) => cg.label === clientGroupValue
            )?.value
          }
        }

        form.reset({
          clientCode: (clientData as { clientCode?: string }).clientCode ?? "",
          clientName: (clientData as { clientName?: string }).clientName ?? "",
          clientGroupId,
          industryTypeIds: industryTypeIds.length > 0 ? industryTypeIds : undefined,
          primaryPhoneNo: (clientData as { primaryPhoneNo?: string }).primaryPhoneNo ?? "",
          secondaryPhoneNo: (clientData as { secondaryPhoneNo?: string }).secondaryPhoneNo ?? "",
          email: (clientData as { email?: string }).email ?? "",
          registeredAddress: (clientData as { registeredAddress?: string }).registeredAddress ?? "",
          city: (clientData as { city?: string }).city ?? "",
          state: (clientData as { state?: string }).state ?? "",
          pincode: (clientData as { pincode?: string }).pincode ?? "",
          googlePlaceId: (clientData as { googlePlaceId?: string }).googlePlaceId ?? "",
          latitude: (clientData as { latitude?: number }).latitude ?? undefined,
          longitude: (clientData as { longitude?: number }).longitude ?? undefined,
          pan: (clientData as { pan?: string }).pan ?? "",
          gst: (clientData as { gst?: string }).gst ?? "",
          billingType: ((clientData as { billingType?: string }).billingType as BillingType | undefined) ?? undefined,
          billingOn: ((clientData as { billingOn?: string }).billingOn as BillingOn | undefined) ?? undefined,
          creditPeriod: (clientData as { creditPeriod?: number }).creditPeriod ?? 0,
          status: ((clientData as { status?: string }).status as QueryStatus) ?? QueryStatus.ACTIVE,
        })
        setPanVerificationStatus(
          (clientData as { pan?: string }).pan ? "VALID" : null
        )
        setGstVerificationStatus(
          (clientData as { gst?: string }).gst ? "VALID" : null
        )
      } else {
        form.reset({
          ...defaultValues,
          clientCode: undefined,
          status: undefined,
        })
        setPanVerificationStatus(null)
        setGstVerificationStatus(null)
      }
    }
  }, [open, clientData, isEdit, clientId, isLoadingClient, industryTypeOptions, clientGroupOptions, form])

  const createMutation = useMutation({
    mutationFn: (values: ClientFormValues) =>
      createClient(mapClientFormToCreateInput(values)),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Client created successfully")
        queryClient.invalidateQueries({ queryKey: ["clients"] })
        onClose()
        onOpenChange(false)
      } else {
        toast.error(result.message)
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to create client")
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, values }: { id: number; values: ClientFormValues }) => {
      const payload = mapClientFormToUpdateInput(values)
      console.log("[Update Client] mutationFn", { id, values, payload })
      const result = await updateClient(id, payload)
      console.log("[Update Client] mutationFn result", result)
      return result
    },
    onSuccess: (result) => {
      console.log("[Update Client] onSuccess", result)
      if (result.success) {
        toast.success("Client updated successfully")
        queryClient.invalidateQueries({ queryKey: ["clients"] })
        onClose()
        onOpenChange(false)
      } else {
        toast.error(result.message)
      }
    },
    onError: (error) => {
      console.error("[Update Client] onError", error)
      toast.error(error instanceof Error ? error.message : "Failed to update client")
    },
  })

  const onInvalid = (errors: unknown) => {
    console.error("[Update Client] form validation failed", errors)
  }

  const onSubmit = (values: ClientFormValues) => {
    console.log("[Update Client] onSubmit called", { mode, clientId, values })
    if (mode === "create") {
      createMutation.mutate(values)
    } else if (mode === "edit" && clientId) {
      updateMutation.mutate({ id: clientId, values })
    } else {
      console.warn("[Update Client] onSubmit skipped", { mode, clientId })
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="h-full w-full sm:max-w-6xl"
      >
        <SheetHeader>
          <SheetTitle>
            {mode === "create" ? "Create Client" : "Edit Client"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-6 py-4 space-y-6">
          {isEdit && isLoadingClient ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              Loading...
            </div>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                className="flex flex-col gap-6"
              >
                {/* General Information */}
                <FormSectionCard
                  title="General Information"
                  subheading="Basic details about the client/entity."
                >
                  {showClientCode && (
                    <FormField
                      control={form.control}
                      name="clientCode"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Client Code</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto-generated"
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

                  <FormField
                    control={form.control}
                    name="clientName"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>
                          Client Name <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Acme Logistics Pvt Ltd"
                            {...field}
                            // value={field.value ? field.value.toUpperCase() : ""}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clientGroupId"
                    render={({ field }) => (
                      <FormItem className="min-w-0 w-full">
                        <FormLabel>Client Group</FormLabel>
                        <Select
                          onValueChange={(val) =>
                            field.onChange(val === "" ? undefined : Number(val))
                          }
                          value={field.value ? String(field.value) : ""}
                        >
                          <FormControl>
                            <SelectTrigger
                              clearable
                              value={field.value ? String(field.value) : ""}
                              onClear={() => field.onChange(undefined)}
                            >
                              <SelectValue placeholder="Select client group" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {clientGroupOptions.length === 0 ? (
                              <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                Not found
                              </div>
                            ) : (
                              clientGroupOptions.map((cg) => (
                                <SelectItem
                                  key={cg.value}
                                  value={String(cg.value)}
                                  disabled={cg.status !== QueryStatus.ACTIVE}
                                >
                                  {cg.label}
                                  {cg.status !== QueryStatus.ACTIVE
                                    ? ` (${cg.status})`
                                    : ""}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="industryTypeIds"
                    render={({ field }) => (
                      <FormItem className="min-w-0 w-full">
                        <FormLabel>Industry Types</FormLabel>
                        <FormControl>
                          <MultiSelect
                            options={industryTypeOptions}
                            selected={field.value ?? []}
                            onChange={(val) =>
                              field.onChange(val?.length ? val : undefined)
                            }
                            placeholder="Select industry types..."
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="primaryPhoneNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 98xxxxxxx" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="secondaryPhoneNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Secondary Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 98xxxxxxx" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="client@example.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </FormSectionCard>

                {/* Registered Address */}
                <FormSectionCard
                  title="Registered Address"
                  subheading="Use the search bar to auto-fill location details."
                  gridCols="md:grid-cols-3"
                >
                  <FormField
                    control={form.control}
                    name="registeredAddress"
                    render={({ field }) => (
                      <FormItem className="md:col-span-3">
                        <FormLabel>Search Address</FormLabel>
                        <FormControl>
                          <GoogleAutocompleteInput
                            value={field.value || ""}
                            onChange={field.onChange}
                            disableAutoTrigger={isEdit}
                            onAddressSelect={(addr) => {
                              if (addr.fullAddress)
                                form.setValue(
                                  "registeredAddress",
                                  addr.fullAddress,
                                  { shouldDirty: true }
                                )
                              if (addr.city)
                                form.setValue("city", addr.city ?? "", {
                                  shouldDirty: true,
                                })
                              if (addr.state)
                                form.setValue("state", addr.state ?? "", {
                                  shouldDirty: true,
                                })
                              if (addr.pincode)
                                form.setValue("pincode", addr.pincode ?? "", {
                                  shouldDirty: true,
                                })
                              if (addr.placeId)
                                form.setValue("googlePlaceId", addr.placeId ?? "", {
                                  shouldDirty: true,
                                })
                              if (addr.lat != null)
                                form.setValue("latitude", addr.lat, {
                                  shouldDirty: true,
                                })
                              if (addr.lng != null)
                                form.setValue("longitude", addr.lng, {
                                  shouldDirty: true,
                                })
                            }}
                            placeholder="Type area / city, e.g. Balewadi Pune"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                </FormSectionCard>

                {/* Billing & Compliance */}
                <FormSectionCard
                  title="Billing & Compliance"
                  subheading="Taxation and payment terms."
                >
                  <GSTField
                    control={form.control}
                    name="gst"
                    onVerified={(data) => {
                      form.setValue("gst", data.gst, { shouldDirty: true })
                      form.setValue("pan", data.pan, { shouldDirty: true })
                      setPanVerificationStatus("VALID")
                      setGstVerificationStatus("VALID")
                    }}
                  />

                  <PanField
                    control={form.control}
                    name="pan"
                    onVerificationChange={(status) =>
                      setPanVerificationStatus(status)
                    }       
                  />


                  <FormField
                    control={form.control}
                    name="billingType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Billing Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value ?? ""}                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={BillingType.NEFT}>NEFT</SelectItem>
                            <SelectItem value={BillingType.CHEQUE}>CHEQUE</SelectItem>
                            <SelectItem value={BillingType.RTGS}>RTGS</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="billingOn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Billing On</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value ?? ""}                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={BillingOn.EPOD}>EPOD</SelectItem>
                            <SelectItem value={BillingOn.HPOD}>HPOD</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="creditPeriod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Credit Period</FormLabel>
                        <Select
                          onValueChange={(val) =>
                            field.onChange(Number(val))
                          }
                          value={String(field.value ?? 0)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select credit period" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CREDIT_PERIOD_OPTIONS.map((opt) => (
                              <SelectItem
                                key={opt.value}
                                value={String(opt.value)}
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {showStatus && (
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Status <span className="text-destructive">*</span>
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value ?? ""}                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={QueryStatus.ACTIVE}>Active</SelectItem>
                              <SelectItem value={QueryStatus.INACTIVE}>Inactive</SelectItem>
                              <SelectItem value={QueryStatus.BLOCKED}>Blocked</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </FormSectionCard>

                <SheetFooter className="flex-row gap-2 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      onClose()
                      onOpenChange(false)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      !form.formState.isDirty ||
                      !panVerified ||
                      !gstVerified
                    }
                    onClick={() => {
                      const disabled =
                        isSubmitting ||
                        !form.formState.isDirty ||
                        !panVerified ||
                        !gstVerified
                      console.log("[Update Client] button click", {
                        isSubmitting,
                        isDirty: form.formState.isDirty,
                        panVerified,
                        gstVerified,
                        disabled,
                        errors: form.formState.errors,
                      })
                    }}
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
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

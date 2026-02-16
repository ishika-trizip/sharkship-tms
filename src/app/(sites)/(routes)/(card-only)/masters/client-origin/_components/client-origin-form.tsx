"use client"

import { useEffect, useRef, useMemo } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  clientOriginSchema,
  type ClientOriginFormValues,
  mapClientOriginFormToCreateInput,
} from "../schema"
import { createClientOrigin } from "@/actions/client-origin/create-client-origin"
import { getClientGroupsDropdown } from "@/actions/client-group/get-client-groups-dropdown"
import { getClientsForOriginDropdown } from "@/actions/client-origin/get-clients-for-origin-dropdown"
import { getBranchTypesDropdown } from "@/actions/client-origin/get-branch-types-dropdown"
import { BillingMethod, QueryStatus, RateType } from "@/constants"
import { GoogleAutocompleteInput } from "@/components/google/google-autocomplete"
import { MultiSelect } from "@/components/ui/multi-select"
import { FormSectionCard } from "@/components/common/form-section-card"
import { PanField, GSTField } from "@/components/generic/form-fields"
import type { ClientForOriginOption } from "@/actions/client-origin/get-clients-for-origin-dropdown"

type ClientOriginFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onClose: () => void
  visibleColumns?: string[]
}

const defaultValues: ClientOriginFormValues = {
  clientGroupId: undefined,
  clientId: 0 as unknown as number,
  originName: "",
  cx: "",
  cxManager: "",
  kam: "",
  bdManager: "",
  implantMapping: "",
  opsManager: "",
  supplyPoc: "",
  supplyManager: "",
  advancePayment: "",
  branchTypeIds: undefined,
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
  panGstFromClient: false,
  billingType: undefined,
  rateType: undefined,
  status: QueryStatus.ACTIVE,
  geoVerified: false,
}

export function ClientOriginForm({
  open,
  onOpenChange,
  onClose,
  visibleColumns = [],
}: ClientOriginFormProps) {
  const queryClient = useQueryClient()
  const lastClientPanGst = useRef<{ pan: string; gst: string }>({ pan: "", gst: "" })
  const [panVerificationStatus, setPanVerificationStatus] = React.useState<"VALID" | null>(null)
  const [gstVerificationStatus, setGstVerificationStatus] = React.useState<"VALID" | null>(null)

  const form = useForm<ClientOriginFormValues>({
    resolver: zodResolver(clientOriginSchema),
    defaultValues,
  })

  const clientGroupId = form.watch("clientGroupId")
  const clientId = form.watch("clientId")
  const panValue = form.watch("pan") as string | undefined
  const gstValue = form.watch("gst") as string | undefined
  const panVerified = !panValue?.trim() || panVerificationStatus === "VALID"
  const gstVerified = !gstValue?.trim() || gstVerificationStatus === "VALID"

  // When user manually changes PAN/GST, set panGstFromClient = false
  useEffect(() => {
    if (!open) return
    const pan = (panValue ?? "").trim()
    const gst = (gstValue ?? "").trim()
    const last = lastClientPanGst.current
    const userChangedPan = pan !== last.pan
    const userChangedGst = gst !== last.gst
    if (userChangedPan || userChangedGst) {
      form.setValue("panGstFromClient", false, { shouldDirty: true })
    }
  }, [open, panValue, gstValue, form])

  const { data: clientGroupsData } = useQuery({
    queryKey: ["client-groups-dropdown"],
    queryFn: getClientGroupsDropdown,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  })

  const clientGroupOptions = useMemo(
    () => clientGroupsData?.data ?? [],
    [clientGroupsData?.data]
  )

  const { data: clientsList, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients-for-origin", clientGroupId],
    queryFn: () => getClientsForOriginDropdown(clientGroupId),
    staleTime: 2 * 60 * 1000,
    enabled: open && clientGroupId != null,
  })

  const clientOptions = useMemo(() => (Array.isArray(clientsList) ? clientsList : []) as ClientForOriginOption[], [clientsList])

  const { data: branchTypesList } = useQuery({
    queryKey: ["branch-types-dropdown"],
    queryFn: getBranchTypesDropdown,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  })

  const branchTypeOptions = useMemo(
    () => (Array.isArray(branchTypesList) ? branchTypesList : []).map((b: { label: string; value: number }) => ({ label: b.label, value: b.value })),
    [branchTypesList]
  )

  // On client group change: clear client selection
  useEffect(() => {
    if (!open) return
    form.setValue("clientId", 0 as unknown as number, { shouldDirty: true })
    form.setValue("pan", "", { shouldDirty: true })
    form.setValue("gst", "", { shouldDirty: true })
    form.setValue("panGstFromClient", false, { shouldDirty: true })
    lastClientPanGst.current = { pan: "", gst: "" }
    setPanVerificationStatus(null)
    setGstVerificationStatus(null)
  }, [clientGroupId, open, form])

  // On client select: auto-fill PAN/GST and set panGstFromClient
  useEffect(() => {
    if (!open || clientId == null || !clientOptions.length) return
    const client = clientOptions.find((c) => c.value === clientId)
    if (!client) return
    const pan = (client.pan ?? "").trim()
    const gst = (client.gst ?? "").trim()
    lastClientPanGst.current = { pan, gst }
    form.setValue("pan", pan, { shouldDirty: true })
    form.setValue("gst", gst, { shouldDirty: true })
    if (pan && gst) {
      form.setValue("panGstFromClient", true, { shouldDirty: true })
      setPanVerificationStatus("VALID")
      setGstVerificationStatus("VALID")
    } else {
      form.setValue("panGstFromClient", false, { shouldDirty: true })
      setPanVerificationStatus(pan ? "VALID" : null)
      setGstVerificationStatus(gst ? "VALID" : null)
    }
  }, [clientId, clientOptions, open, form])

  useEffect(() => {
    if (open) {
      form.reset(defaultValues)
      lastClientPanGst.current = { pan: "", gst: "" }
      setPanVerificationStatus(null)
      setGstVerificationStatus(null)
    }
  }, [open, form])

  const createMutation = useMutation({
    mutationFn: (values: ClientOriginFormValues) =>
      createClientOrigin(mapClientOriginFormToCreateInput(values)),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Client origin created successfully")
        queryClient.invalidateQueries({ queryKey: ["client-origins"] })
        onClose()
        onOpenChange(false)
      } else {
        toast.error(result.message)
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to create client origin")
    },
  })

  const onSubmit = (values: ClientOriginFormValues) => {
    createMutation.mutate(values)
  }

  const isSubmitting = createMutation.isPending

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="h-full w-full sm:max-w-6xl">
        <SheetHeader>
          <SheetTitle>Create Client Origin</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-6 py-4 space-y-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-6"
            >
              <FormSectionCard
                title="General Information"
                subheading="Select group and client; origin details."
              >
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
                        value={field.value != null ? String(field.value) : ""}
                      >
                        <FormControl>
                          <SelectTrigger
                            clearable
                            value={field.value != null ? String(field.value) : ""}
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
                                {cg.status !== QueryStatus.ACTIVE ? ` (${cg.status})` : ""}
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
                  name="clientId"
                  render={({ field }) => (
                    <FormItem className="min-w-0 w-full">
                      <FormLabel>
                        Client <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={(val) =>
                          field.onChange(val === "" ? 0 : Number(val))
                        }
                        value={field.value && field.value > 0 ? String(field.value) : ""}
                        disabled={clientGroupId == null || clientsLoading}
                      >
                        <FormControl>
                          <SelectTrigger
                            clearable
                            value={field.value && field.value > 0 ? String(field.value) : ""}
                            onClear={() => field.onChange(0 as unknown as number)}
                          >
                            <SelectValue placeholder={clientGroupId == null ? "Select group first" : "Select client"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clientOptions.length === 0 ? (
                            <div className="px-2 py-1.5 text-sm text-muted-foreground">
                              Not found
                            </div>
                          ) : (
                            clientOptions.map((c) => (
                              <SelectItem key={c.value} value={String(c.value)}>
                                {c.label}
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
                  name="originName"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>
                        Origin Name <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Mumbai HQ" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cx"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CX</FormLabel>
                      <FormControl>
                        <Input placeholder="CX" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cxManager"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CX Manager</FormLabel>
                      <FormControl>
                        <Input placeholder="CX Manager" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="kam"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>KAM <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Key Account Manager" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bdManager"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>BD Manager <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Business Development Manager" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="implantMapping"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Implant Mapping</FormLabel>
                      <FormControl>
                        <Input placeholder="Implant Mapping" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="opsManager"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ops Manager <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Operations Manager" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="supplyPoc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supply POC</FormLabel>
                      <FormControl>
                        <Input placeholder="Supply POC" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="supplyManager"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supply Manager</FormLabel>
                      <FormControl>
                        <Input placeholder="Supply Manager" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="advancePayment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Advance Payment</FormLabel>
                      <FormControl>
                        <Input placeholder="Advance Payment" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="branchTypeIds"
                  render={({ field }) => (
                    <FormItem className="min-w-0 w-full">
                      <FormLabel>Origin Branches</FormLabel>
                      <FormControl>
                        <MultiSelect
                          options={branchTypeOptions}
                          selected={field.value ?? []}
                          onChange={(val) => field.onChange(val?.length ? val : undefined)}
                          placeholder="Select branches..."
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
                        <Input placeholder="origin@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSectionCard>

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
                          disableAutoTrigger={false}
                          onAddressSelect={(addr) => {
                            if (addr.fullAddress) form.setValue("registeredAddress", addr.fullAddress, { shouldDirty: true })
                            if (addr.city) form.setValue("city", addr.city ?? "", { shouldDirty: true })
                            if (addr.state) form.setValue("state", addr.state ?? "", { shouldDirty: true })
                            if (addr.pincode) form.setValue("pincode", addr.pincode ?? "", { shouldDirty: true })
                            if (addr.placeId) form.setValue("googlePlaceId", addr.placeId ?? "", { shouldDirty: true })
                            if (addr.lat != null) form.setValue("latitude", addr.lat, { shouldDirty: true })
                            if (addr.lng != null) form.setValue("longitude", addr.lng, { shouldDirty: true })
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
                        <Input placeholder="Auto-filled from Google" {...field} />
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
                        <Input placeholder="Auto-filled from Google" {...field} />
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
                        <Input placeholder="Auto-filled from Google" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSectionCard>

              <FormSectionCard
                title="Billing & PAN/GST"
                subheading="PAN/GST auto-fill from client when selected; set panGstFromClient when prefilled."
              >
                <GSTField
                  control={form.control}
                  name="gst"
                  onVerified={(data) => {
                    form.setValue("gst", data.gst, { shouldDirty: true })
                    form.setValue("pan", data.pan, { shouldDirty: true })
                    setPanVerificationStatus("VALID")
                    setGstVerificationStatus("VALID")
                    form.setValue("panGstFromClient", false, { shouldDirty: true })
                  }}
                />
                <PanField
                  control={form.control}
                  name="pan"
                  onVerificationChange={(status) => setPanVerificationStatus(status)}
                />
                <FormField
                  control={form.control}
                  name="panGstFromClient"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                          disabled
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>PAN/GST from client (auto when client has PAN & GST)</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="billingType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billing Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={BillingMethod.FCM}>FCM</SelectItem>
                          <SelectItem value={BillingMethod.RCM}>RCM</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rateType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rate Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={RateType.FTL}>FTL</SelectItem>
                          <SelectItem value={RateType.PMT}>PMT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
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
                <FormField
                  control={form.control}
                  name="geoVerified"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Geo Verified</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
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
                >
                  {isSubmitting ? "Creating..." : "Create"}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  )
}

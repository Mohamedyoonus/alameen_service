"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ClipboardList,
  Eye,
  Hash,
  Laptop,
  MessageSquareText,
  Printer,
  Save,
  UserPlus,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DetailItem } from "@/components/shared/detail-item";
import { FormLabel, SelectField, TextField, TextareaField } from "@/components/shared/form-fields";
import { FormSection } from "@/components/shared/form-section";
import { StatusBadge } from "@/components/shared/status-badge";
import { CustomerPicker } from "@/components/service/customer-picker";
import { TechnicianSelect } from "@/components/service/technician-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useCustomers, useJobs, useNextJobNumber, useTechnicians } from "@/hooks/use-db";
import {
  ACCESSORY_OPTIONS,
  DEVICE_CONDITIONS,
  DEVICE_TYPE_CONFIG,
  INITIAL_STATUSES,
  OTHER_BRAND,
  STATUS_CONFIG,
  getBrandOptions,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { serviceJobSchema, type ServiceJobFormValues } from "@/schemas/service-job.schema";
import { ApiError, getErrorMessage } from "@/services/api";
import { customerService } from "@/services/customer.service";
import { jobService } from "@/services/job.service";
import type { DeviceInfo, DeviceType, ServiceJob, ServiceStatus } from "@/types";
import { formatDate, fromDateInputValue, toDateInputValue } from "@/utils/date";

type Props = { mode: "create" } | { mode: "edit"; job: ServiceJob };

function defaultValues(props: Props, prefillCustomerId: string | null): ServiceJobFormValues {
  if (props.mode === "edit") {
    const { job } = props;
    const knownBrand = getBrandOptions(job.device.type).includes(job.device.brand);
    return {
      customer: { mode: "existing", id: job.customerId, name: "", mobile: "", email: "", address: "" },
      device: {
        type: job.device.type,
        brand: knownBrand ? job.device.brand : OTHER_BRAND,
        otherBrand: knownBrand ? "" : job.device.brand,
        model: job.device.model,
        serialNumber: job.device.serialNumber,
        accessories: job.device.accessories,
        otherAccessories: job.device.otherAccessories,
      },
      complaint: {
        description: job.complaint,
        condition: job.deviceCondition,
        physicalDamage: job.physicalDamage,
        additionalNotes: job.additionalNotes,
      },
      // Status is changed through the workflow, not this form.
      service: { technicianId: job.technicianId ?? "", receivedDate: toDateInputValue(job.receivedAt), status: "received" },
    };
  }
  return {
    customer: { mode: "existing", id: prefillCustomerId ?? "", name: "", mobile: "", email: "", address: "" },
    device: {
      type: "laptop",
      brand: "",
      otherBrand: "",
      model: "",
      serialNumber: "",
      accessories: [],
      otherAccessories: "",
    },
    complaint: { description: "", condition: "", physicalDamage: "", additionalNotes: "" },
    service: { technicianId: "", receivedDate: toDateInputValue(new Date()), status: "received" },
  };
}

/** Received date input → ISO timestamp (now for today, otherwise mid-morning). */
function toReceivedAt(value: string, previous?: string): string {
  if (previous && toDateInputValue(previous) === value) return previous;
  const date = fromDateInputValue(value) ?? new Date();
  const now = new Date();
  if (toDateInputValue(date) === toDateInputValue(now)) return now.toISOString();
  date.setHours(10, 0, 0, 0);
  return date.toISOString();
}

function toDevice(values: ServiceJobFormValues["device"]): DeviceInfo {
  return {
    type: values.type,
    brand: values.brand === OTHER_BRAND ? values.otherBrand.trim() : values.brand,
    model: values.model,
    serialNumber: values.serialNumber,
    accessories: values.accessories,
    otherAccessories: values.otherAccessories,
  };
}

export function ServiceJobForm(props: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEdit = props.mode === "edit";
  const editingJob = props.mode === "edit" ? props.job : null;
  const customers = useCustomers();
  const technicians = useTechnicians();
  const jobs = useJobs();
  const nextJobNumber = useNextJobNumber();

  const prefillCustomerId = useMemo(() => {
    const id = searchParams.get("customer");
    return id && customers.some((customer) => customer.id === id) ? id : null;
    // Only used for the initial values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const form = useForm<ServiceJobFormValues>({
    resolver: zodResolver(serviceJobSchema) as Resolver<ServiceJobFormValues>,
    defaultValues: defaultValues(props, prefillCustomerId),
    mode: "onTouched",
  });
  const { control } = form;
  const [submitting, setSubmitting] = useState<"save" | "print" | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const values = useWatch({ control });
  const customerMode = values.customer?.mode ?? "existing";
  const deviceType = (values.device?.type ?? "laptop") as DeviceType;
  const brand = values.device?.brand ?? "";
  const selectedCustomer = customers.find((customer) => customer.id === values.customer?.id);
  const selectedTechnician = technicians.find((technician) => technician.id === values.service?.technicianId);
  const isDirty = form.formState.isDirty;

  const duplicateCustomer = useMemo(() => {
    const mobile = values.customer?.mobile ?? "";
    if (customerMode !== "new" || mobile.replace(/\D/g, "").length < 7) return undefined;
    return customerService.findByMobile(mobile);
  }, [customerMode, values.customer?.mobile]);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty || submitting) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, submitting]);

  const cancelHref = editingJob ? `/service/${editingJob.id}` : "/service";

  async function submit(formValues: ServiceJobFormValues, print: boolean) {
    setSubmitting(print ? "print" : "save");
    try {
      if (editingJob) {
        const updated = await jobService.update(editingJob.id, {
          customerId: formValues.customer.id,
          device: toDevice(formValues.device),
          complaint: formValues.complaint.description,
          deviceCondition: formValues.complaint.condition,
          physicalDamage: formValues.complaint.physicalDamage,
          additionalNotes: formValues.complaint.additionalNotes,
          technicianId: formValues.service.technicianId || null,
          receivedAt: toReceivedAt(formValues.service.receivedDate, editingJob.receivedAt),
        });
        form.reset(formValues);
        toast.success(`${updated.jobNumber} updated`);
        router.push(print ? `/print/job-card/${updated.id}?autoprint=1` : `/service/${updated.id}`);
        return;
      }

      const created = await jobService.create({
        customer:
          formValues.customer.mode === "new"
            ? {
                mode: "new",
                data: {
                  name: formValues.customer.name,
                  mobile: formValues.customer.mobile,
                  email: formValues.customer.email,
                  address: formValues.customer.address,
                },
              }
            : { mode: "existing", id: formValues.customer.id },
        device: toDevice(formValues.device),
        complaint: formValues.complaint.description,
        deviceCondition: formValues.complaint.condition,
        physicalDamage: formValues.complaint.physicalDamage,
        additionalNotes: formValues.complaint.additionalNotes,
        technicianId: formValues.service.technicianId || null,
        receivedAt: toReceivedAt(formValues.service.receivedDate),
        status: formValues.service.status,
      });
      form.reset(formValues);
      toast.success(`Service job ${created.jobNumber} created`, {
        description: print ? "Opening the job card for printing…" : "The device has been registered.",
      });
      router.push(print ? `/print/job-card/${created.id}?autoprint=1` : `/service/${created.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.field === "mobile") {
        form.setError("customer.mobile", { message: error.message }, { shouldFocus: true });
      } else if (error instanceof ApiError && error.field === "technicianId") {
        form.setError("service.technicianId", { message: error.message }, { shouldFocus: true });
      } else {
        toast.error(getErrorMessage(error));
      }
      setSubmitting(null);
    }
  }

  function onInvalid() {
    toast.error("Please fix the highlighted fields before saving.");
  }

  function handleCancel() {
    if (isDirty) setConfirmLeave(true);
    else router.push(cancelHref);
  }

  const brandOptions = getBrandOptions(deviceType).map((option) => ({ value: option, label: option }));
  const pending = submitting !== null;

  return (
    <>
      <form
        onSubmit={form.handleSubmit((formValues) => submit(formValues, false), onInvalid)}
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
        noValidate
      >
        <div className="min-w-0 space-y-6">
          {/* ---------- A. Customer ---------- */}
          <FormSection
            step="A"
            title="Customer information"
            description={isEdit ? "The customer this device belongs to." : "Select a registered customer or add a new one."}
          >
            <FieldGroup>
              {!isEdit ? (
                <Controller
                  control={control}
                  name="customer.mode"
                  render={({ field }) => (
                    <div role="radiogroup" aria-label="Customer type" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:w-96">
                      {(
                        [
                          { value: "existing", label: "Existing customer", icon: Users },
                          { value: "new", label: "New customer", icon: UserPlus },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={field.value === option.value}
                          onClick={() => {
                            field.onChange(option.value);
                            form.clearErrors("customer");
                          }}
                          className={cn(
                            "inline-flex h-8 items-center justify-center gap-2 rounded-md text-sm transition-colors",
                            field.value === option.value
                              ? "bg-card font-medium text-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <option.icon className="size-4" />
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                />
              ) : null}

              {customerMode === "existing" ? (
                <>
                  <Controller
                    control={control}
                    name="customer.id"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FormLabel htmlFor="customer-picker" required>
                          Customer
                        </FormLabel>
                        <CustomerPicker
                          id="customer-picker"
                          value={field.value}
                          invalid={fieldState.invalid}
                          onChange={(id) => {
                            field.onChange(id);
                            form.clearErrors("customer.id");
                          }}
                          onAddNew={isEdit ? undefined : () => form.setValue("customer.mode", "new", { shouldDirty: true })}
                        />
                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    )}
                  />
                  {selectedCustomer ? (
                    <div className="rounded-lg border bg-muted/30 p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">
                          {selectedCustomer.name}{" "}
                          <span className="font-normal text-muted-foreground">· {selectedCustomer.id}</span>
                        </p>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/customers/${selectedCustomer.id}`} target="_blank">
                            <Eye /> Profile
                          </Link>
                        </Button>
                      </div>
                      <dl className="grid gap-4 sm:grid-cols-3">
                        <DetailItem label="Mobile number" value={selectedCustomer.mobile} />
                        <DetailItem label="Email" value={selectedCustomer.email} />
                        <DetailItem
                          label="Previous jobs"
                          value={String(
                            jobs.filter((job) => job.customerId === selectedCustomer.id && job.id !== editingJob?.id).length,
                          )}
                        />
                        <DetailItem label="Address" value={selectedCustomer.address} className="sm:col-span-3" />
                      </dl>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField control={control} name="customer.name" label="Customer name" required autoComplete="off" placeholder="e.g. Mohammed Arshad" />
                  <TextField
                    control={control}
                    name="customer.mobile"
                    label="Mobile number"
                    required
                    inputMode="tel"
                    autoComplete="off"
                    placeholder="e.g. 98470 21455"
                  />
                  {duplicateCustomer ? (
                    <div className="flex flex-col gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2.5 text-sm sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        This number belongs to <span className="font-medium">{duplicateCustomer.name}</span> (
                        {duplicateCustomer.id}).
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          form.setValue("customer.mode", "existing", { shouldDirty: true });
                          form.setValue("customer.id", duplicateCustomer.id, { shouldDirty: true });
                          form.clearErrors("customer");
                        }}
                      >
                        Use existing customer
                      </Button>
                    </div>
                  ) : null}
                  <TextField
                    control={control}
                    name="customer.email"
                    label="Email"
                    type="email"
                    autoComplete="off"
                    placeholder="name@example.com"
                    className="sm:col-span-2"
                  />
                  <TextareaField
                    control={control}
                    name="customer.address"
                    label="Address"
                    maxLength={250}
                    placeholder="House / flat, street, area"
                    className="sm:col-span-2"
                  />
                </div>
              )}
            </FieldGroup>
          </FormSection>

          {/* ---------- B. Device ---------- */}
          <FormSection step="B" title="Device information" description="Identify the device and record everything received with it.">
            <FieldGroup>
              <Controller
                control={control}
                name="device.type"
                render={({ field }) => (
                  <Field>
                    <FormLabel htmlFor="device-type-laptop" required>
                      Device type
                    </FormLabel>
                    <RadioGroup
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        const options = getBrandOptions(value as DeviceType);
                        if (brand && !options.includes(brand)) form.setValue("device.brand", "", { shouldDirty: true });
                      }}
                      className="grid gap-3 sm:grid-cols-2"
                    >
                      {(Object.keys(DEVICE_TYPE_CONFIG) as DeviceType[]).map((type) => {
                        const config = DEVICE_TYPE_CONFIG[type];
                        const active = field.value === type;
                        return (
                          <label
                            key={type}
                            htmlFor={`device-type-${type}`}
                            className={cn(
                              "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50",
                              active && "border-primary/50 bg-primary/5",
                            )}
                          >
                            <RadioGroupItem id={`device-type-${type}`} value={type} />
                            <span className={cn("flex size-9 items-center justify-center rounded-lg", active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                              <config.icon className="size-4.5" />
                            </span>
                            <span>
                              <span className="block text-sm font-medium">{config.label}</span>
                              <span className="block text-xs text-muted-foreground">{config.description}</span>
                            </span>
                          </label>
                        );
                      })}
                    </RadioGroup>
                  </Field>
                )}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField control={control} name="device.brand" label="Brand" required placeholder="Select brand" options={brandOptions} />
                {brand === OTHER_BRAND ? (
                  <TextField control={control} name="device.otherBrand" label="Brand name" required placeholder="Enter brand" />
                ) : null}
                <TextField
                  control={control}
                  name="device.model"
                  label="Model"
                  required
                  placeholder={deviceType === "laptop" ? "e.g. Inspiron 15 3520" : "e.g. OptiPlex 3080 MT"}
                />
                <TextField
                  control={control}
                  name="device.serialNumber"
                  label="Serial number"
                  placeholder="e.g. 8JX4KQ3"
                  description="Usually on the bottom label. Enter N/A if unavailable."
                />
              </div>

              <Controller
                control={control}
                name="device.accessories"
                render={({ field }) => {
                  const selected = new Set(field.value);
                  return (
                    <Field>
                      <FieldLabel>Accessories received</FieldLabel>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {ACCESSORY_OPTIONS.map((item) => {
                          const id = `accessory-${item.replace(/\W+/g, "-").toLowerCase()}`;
                          const checked = selected.has(item);
                          return (
                            <label
                              key={item}
                              htmlFor={id}
                              className={cn(
                                "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted/50",
                                checked && "border-primary/40 bg-primary/5",
                              )}
                            >
                              <Checkbox
                                id={id}
                                checked={checked}
                                onCheckedChange={(value) => {
                                  const next = new Set(selected);
                                  if (value === true) next.add(item);
                                  else next.delete(item);
                                  field.onChange(ACCESSORY_OPTIONS.filter((option) => next.has(option)));
                                }}
                              />
                              {item}
                            </label>
                          );
                        })}
                      </div>
                      <FieldDescription>Tick everything handed over with the device. Leave empty if none.</FieldDescription>
                    </Field>
                  );
                }}
              />
              <TextField
                control={control}
                name="device.otherAccessories"
                label="Other accessories"
                placeholder="e.g. Stylus pen, docking station"
              />
            </FieldGroup>
          </FormSection>

          {/* ---------- C. Complaint ---------- */}
          <FormSection step="C" title="Customer complaint" description="Describe the problem and the device's condition at check-in.">
            <FieldGroup>
              <TextareaField
                control={control}
                name="complaint.description"
                label="Complaint description"
                required
                maxLength={1000}
                placeholder="What is the customer reporting? When did it start? Any error messages?"
                className="[&_textarea]:min-h-28"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  control={control}
                  name="complaint.condition"
                  label="Initial device condition"
                  required
                  placeholder="Select condition"
                  options={DEVICE_CONDITIONS.map((condition) => ({ value: condition, label: condition }))}
                />
                <div className="hidden sm:block" />
                <TextareaField
                  control={control}
                  name="complaint.physicalDamage"
                  label="Physical damage details"
                  maxLength={500}
                  placeholder="Scratches, dents, cracked screen, missing screws or keys…"
                />
                <TextareaField
                  control={control}
                  name="complaint.additionalNotes"
                  label="Additional notes"
                  maxLength={500}
                  placeholder="Passwords provided, data backup request, urgency…"
                />
              </div>
            </FieldGroup>
          </FormSection>

          {/* ---------- D. Service ---------- */}
          <FormSection step="D" title="Service information" description="Who will handle the job and when it was received.">
            <FieldGroup>
              <div className="grid gap-5 sm:grid-cols-2">
                <Controller
                  control={control}
                  name="service.technicianId"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="service-technician">Assigned technician</FieldLabel>
                      <TechnicianSelect
                        id="service-technician"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        allowUnassigned={!editingJob || editingJob.status === "received"}
                        currentId={editingJob?.technicianId}
                        invalid={fieldState.invalid}
                      />
                      {fieldState.error ? (
                        <FieldError errors={[fieldState.error]} />
                      ) : (
                        <FieldDescription>Sorted by current workload — lightest first.</FieldDescription>
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="service.receivedDate"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FormLabel htmlFor="service-received-date" required>
                        Received date
                      </FormLabel>
                      <Input
                        id="service-received-date"
                        type="date"
                        max={toDateInputValue(new Date())}
                        {...field}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              </div>

              {isEdit && editingJob ? (
                <Field>
                  <FieldLabel>Current status</FieldLabel>
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={editingJob.status} />
                    <span className="text-xs text-muted-foreground">
                      Change the status from the job details page to keep the status history accurate.
                    </span>
                  </div>
                </Field>
              ) : (
                <Controller
                  control={control}
                  name="service.status"
                  render={({ field }) => (
                    <Field>
                      <FieldLabel>Initial service status</FieldLabel>
                      <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-2">
                        {INITIAL_STATUSES.map((status: ServiceStatus) => {
                          const config = STATUS_CONFIG[status];
                          const active = field.value === status;
                          return (
                            <label
                              key={status}
                              htmlFor={`initial-${status}`}
                              className={cn(
                                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50",
                                active && "border-primary/50 bg-primary/5",
                              )}
                            >
                              <RadioGroupItem id={`initial-${status}`} value={status} className="mt-0.5" />
                              <span>
                                <span className="block text-sm font-medium">{config.label}</span>
                                <span className="block text-xs text-muted-foreground">
                                  {status === "received" ? "Queue the device for diagnosis" : "Technician starts work right away"}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    </Field>
                  )}
                />
              )}
            </FieldGroup>
          </FormSection>
        </div>

        {/* ---------- Summary & actions ---------- */}
        <aside className="space-y-4 xl:sticky xl:top-22">
          <Card className="gap-0 py-0">
            <CardHeader className="border-b py-4">
              <CardTitle className="text-sm font-semibold">Job summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 py-4 text-sm">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-primary/5 px-3 py-2.5 ring-1 ring-primary/15">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Hash className="size-4" /> Job number
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-semibold">{editingJob?.jobNumber ?? nextJobNumber}</span>
                  {!isEdit ? <Badge variant="secondary">Auto</Badge> : null}
                </span>
              </div>
              <dl className="space-y-3">
                <SummaryRow icon={UserRound} label="Customer">
                  {customerMode === "new"
                    ? values.customer?.name || <Muted>New customer</Muted>
                    : selectedCustomer?.name ?? <Muted>Not selected</Muted>}
                </SummaryRow>
                <SummaryRow icon={Laptop} label="Device">
                  {values.device?.model
                    ? `${values.device.brand === OTHER_BRAND ? values.device.otherBrand : values.device.brand ?? ""} ${values.device.model}`.trim()
                    : <Muted>{DEVICE_TYPE_CONFIG[deviceType].label}</Muted>}
                </SummaryRow>
                <SummaryRow icon={MessageSquareText} label="Accessories">
                  {values.device?.accessories?.length ? `${values.device.accessories.length} item(s)` : <Muted>None</Muted>}
                </SummaryRow>
                <SummaryRow icon={Wrench} label="Technician">
                  {selectedTechnician?.name ?? <Muted>Unassigned</Muted>}
                </SummaryRow>
                <SummaryRow icon={ClipboardList} label="Received">
                  {values.service?.receivedDate ? formatDate(fromDateInputValue(values.service.receivedDate) ?? new Date()) : "—"}
                </SummaryRow>
              </dl>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={editingJob?.status ?? (values.service?.status as ServiceStatus) ?? "received"} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-2">
            <Button type="submit" className="h-9" disabled={pending}>
              {submitting === "save" ? <Spinner /> : <Save />}
              {isEdit ? "Save changes" : "Save Service"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9"
              disabled={pending}
              onClick={form.handleSubmit((formValues) => submit(formValues, true), onInvalid)}
            >
              {submitting === "print" ? <Spinner /> : <Printer />}
              {isEdit ? "Save & Print Job Card" : "Save and Print Job Card"}
            </Button>
            <Button type="button" variant="ghost" className="h-9" disabled={pending} onClick={handleCancel}>
              Cancel
            </Button>
          </div>
          {!isEdit ? (
            <p className="px-1 text-xs text-muted-foreground">
              Fields marked <span className="text-destructive">*</span> are required. The job number is assigned when you
              save.
            </p>
          ) : null}
        </aside>
      </form>

      <ConfirmDialog
        open={confirmLeave}
        onOpenChange={setConfirmLeave}
        title="Discard unsaved changes?"
        description="You have entered details that have not been saved. If you leave now they will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
        onConfirm={() => {
          form.reset();
          router.push(cancelHref);
        }}
      />
    </>
  );
}

function SummaryRow({ icon: Icon, label, children }: { icon: typeof Hash; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{children}</p>
      </dd>
    </div>
  );
}

function Muted({ children }: { children: React.ReactNode }) {
  return <span className="font-normal text-muted-foreground">{children}</span>;
}


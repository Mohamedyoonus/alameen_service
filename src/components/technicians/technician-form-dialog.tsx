"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, TextField, TextareaField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { TECHNICIAN_SPECIALIZATIONS } from "@/lib/constants";
import { emptyTechnicianValues, technicianSchema, type TechnicianFormValues } from "@/schemas/technician.schema";
import { ApiError, getErrorMessage } from "@/services/api";
import { technicianService } from "@/services/technician.service";
import type { Technician } from "@/types";

interface TechnicianFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  technician?: Technician | null;
}

export function TechnicianFormDialog({ open, onOpenChange, technician }: TechnicianFormDialogProps) {
  const isEdit = Boolean(technician);
  const form = useForm<TechnicianFormValues>({
    resolver: zodResolver(technicianSchema),
    defaultValues: technician
      ? {
          name: technician.name,
          mobile: technician.mobile,
          email: technician.email,
          address: technician.address,
          specialization: technician.specialization,
          status: technician.status,
        }
      : emptyTechnicianValues,
    mode: "onTouched",
  });
  const pending = form.formState.isSubmitting;

  const specializations = Array.from(
    new Set([...TECHNICIAN_SPECIALIZATIONS, ...(technician ? [technician.specialization] : [])]),
  );

  async function onSubmit(values: TechnicianFormValues) {
    try {
      const saved = technician
        ? await technicianService.update(technician.id, values)
        : await technicianService.create(values);
      toast.success(isEdit ? "Technician updated" : `Technician ${saved.id} added`, { description: saved.name });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.field === "email") {
        form.setError("email", { message: error.message }, { shouldFocus: true });
      } else {
        toast.error(getErrorMessage(error));
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <form
          onSubmit={(event) => {
            event.stopPropagation();
            void form.handleSubmit(onSubmit)(event);
          }}
          className="grid gap-5"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit technician" : "Add technician"}</DialogTitle>
            <DialogDescription>
              {isEdit ? `Update the profile for ${technician?.id}.` : "New technicians can be assigned jobs right away."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <TextField
              control={form.control}
              name="name"
              label="Full name"
              required
              autoFocus
              autoComplete="off"
              placeholder="e.g. Shameer Ahmed"
              className="sm:col-span-2"
            />
            <TextField
              control={form.control}
              name="mobile"
              label="Mobile"
              required
              inputMode="tel"
              autoComplete="off"
              placeholder="e.g. 98471 30021"
            />
            <TextField
              control={form.control}
              name="email"
              label="Email"
              required
              type="email"
              autoComplete="off"
              placeholder="name@alameencomputers.com"
            />
            <SelectField
              control={form.control}
              name="specialization"
              label="Specialization"
              required
              placeholder="Select specialization"
              options={specializations.map((item) => ({ value: item, label: item }))}
              className="sm:col-span-2"
            />
            <TextareaField
              control={form.control}
              name="address"
              label="Address"
              maxLength={250}
              placeholder="House / flat, street, area"
              className="sm:col-span-2"
            />
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <Field orientation="horizontal" className="rounded-lg border p-3 sm:col-span-2">
                  <FieldContent>
                    <FieldLabel htmlFor="technician-status">Active</FieldLabel>
                    <FieldDescription>Inactive technicians keep their history but cannot receive new jobs.</FieldDescription>
                  </FieldContent>
                  <Switch
                    id="technician-status"
                    checked={field.value === "active"}
                    onCheckedChange={(checked) => field.onChange(checked ? "active" : "inactive")}
                  />
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Spinner /> : null}
              {isEdit ? "Save changes" : "Add technician"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

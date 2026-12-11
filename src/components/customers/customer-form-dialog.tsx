"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField, TextareaField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { customerSchema, emptyCustomerValues, type CustomerFormValues } from "@/schemas/customer.schema";
import { ApiError, getErrorMessage } from "@/services/api";
import { customerService } from "@/services/customer.service";
import type { Customer } from "@/types";

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Edit this customer; omit to create a new one. */
  customer?: Customer | null;
  onSaved?: (customer: Customer) => void;
}

export function CustomerFormDialog({ open, onOpenChange, customer, onSaved }: CustomerFormDialogProps) {
  const isEdit = Boolean(customer);
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer
      ? { name: customer.name, mobile: customer.mobile, email: customer.email, address: customer.address }
      : emptyCustomerValues,
    mode: "onTouched",
  });
  const pending = form.formState.isSubmitting;

  async function onSubmit(values: CustomerFormValues) {
    try {
      const saved = customer
        ? await customerService.update(customer.id, values)
        : await customerService.create(values);
      toast.success(isEdit ? "Customer details updated" : `Customer ${saved.id} added`, {
        description: saved.name,
      });
      onSaved?.(saved);
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.field === "mobile") {
        form.setError("mobile", { message: error.message }, { shouldFocus: true });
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
            <DialogTitle>{isEdit ? "Edit customer" : "Add customer"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? `Update contact details for ${customer?.id}.`
                : "A customer ID and registration date are assigned automatically."}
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
              placeholder="e.g. Priya Nair"
              className="sm:col-span-2"
            />
            <TextField
              control={form.control}
              name="mobile"
              label="Mobile number"
              required
              inputMode="tel"
              autoComplete="off"
              placeholder="e.g. 99610 33872"
            />
            <TextField
              control={form.control}
              name="email"
              label="Email"
              type="email"
              autoComplete="off"
              placeholder="name@example.com"
            />
            <TextareaField
              control={form.control}
              name="address"
              label="Address"
              maxLength={250}
              placeholder="House / flat, street, area"
              className="sm:col-span-2"
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Spinner /> : null}
              {isEdit ? "Save changes" : "Add customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

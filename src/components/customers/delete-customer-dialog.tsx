"use client";

import { TriangleExclamationPoint } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useJobs } from "@/hooks/use-db";
import { getErrorMessage } from "@/services/api";
import { customerService } from "@/services/customer.service";
import type { Customer } from "@/types";

interface DeleteCustomerDialogProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteCustomerDialog({ customer, open, onOpenChange, onDeleted }: DeleteCustomerDialogProps) {
  const jobs = useJobs();
  const jobCount = customer ? jobs.filter((job) => job.customerId === customer.id).length : 0;
  const blocked = jobCount > 0;

  async function handleConfirm() {
    if (!customer) return;
    try {
      await customerService.remove(customer.id);
      toast.success(`${customer.name} was deleted`);
      onDeleted?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={blocked ? "This customer cannot be deleted" : `Delete ${customer?.name ?? "customer"}?`}
      description={
        blocked
          ? undefined
          : "The customer record will be permanently removed. This action cannot be undone."
      }
      confirmLabel="Delete customer"
      destructive
      confirmDisabled={blocked}
      onConfirm={handleConfirm}
    >
      {blocked ? (
        <div className="flex gap-3 rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm">
          <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            <span className="font-medium">{customer?.name}</span> has {jobCount} service job
            {jobCount === 1 ? "" : "s"} on record. Customers with service history are kept so job records and printed job
            cards remain valid.
          </p>
        </div>
      ) : null}
    </ConfirmDialog>
  );
}

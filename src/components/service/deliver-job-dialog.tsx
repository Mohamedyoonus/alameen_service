"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useCustomer } from "@/hooks/use-db";
import { getErrorMessage } from "@/services/api";
import { jobService } from "@/services/job.service";
import type { ServiceJob } from "@/types";

interface DeliverJobDialogProps {
  job: ServiceJob;
  note?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Confirmation before a job is marked Delivered (closes the job). */
export function DeliverJobDialog({ job, note = "", open, onOpenChange }: DeliverJobDialogProps) {
  const customer = useCustomer(job.customerId);
  const [handedOver, setHandedOver] = useState(false);
  const accessories = [...job.device.accessories, ...(job.device.otherAccessories ? [job.device.otherAccessories] : [])];

  async function handleConfirm() {
    try {
      await jobService.changeStatus(job.id, "delivered", { note });
      toast.success(`${job.jobNumber} marked as delivered`, {
        description: customer ? `Handed over to ${customer.name}.` : undefined,
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Deliver ${job.jobNumber}?`}
      description="Marking the job as delivered closes it. Check the device and accessories with the customer before confirming."
      confirmLabel="Mark as Delivered"
      confirmDisabled={!handedOver}
      onConfirm={handleConfirm}
    >
      <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-sm">
        <div className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-1.5">
          <span className="text-muted-foreground">Customer</span>
          <span className="font-medium">
            {customer?.name ?? "Unknown"}
            {customer?.mobile ? <span className="font-normal text-muted-foreground"> · {customer.mobile}</span> : null}
          </span>
          <span className="text-muted-foreground">Device</span>
          <span className="font-medium">
            {job.device.brand} {job.device.model}
          </span>
          <span className="text-muted-foreground">Serial no.</span>
          <span className="font-medium">{job.device.serialNumber || "—"}</span>
        </div>
        <div>
          <p className="mb-1.5 text-muted-foreground">Accessories to return</p>
          {accessories.length ? (
            <div className="flex flex-wrap gap-1.5">
              {accessories.map((item) => (
                <Badge key={item} variant="outline" className="bg-card">
                  {item}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground italic">No accessories were received.</p>
          )}
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <Checkbox
          id={`handover-${job.id}`}
          checked={handedOver}
          onCheckedChange={(value) => setHandedOver(value === true)}
          className="mt-0.5"
        />
        <Label htmlFor={`handover-${job.id}`} className="text-sm leading-snug font-normal">
          The device and all listed accessories were handed over to the customer against the job card.
        </Label>
      </div>
    </ConfirmDialog>
  );
}

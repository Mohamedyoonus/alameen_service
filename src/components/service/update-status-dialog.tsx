"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/shared/status-badge";
import { TechnicianSelect } from "@/components/service/technician-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/services/api";
import { jobService } from "@/services/job.service";
import type { ServiceJob, ServiceStatus } from "@/types";
import { nextStatus } from "@/utils/metrics";

interface UpdateStatusDialogProps {
  job: ServiceJob;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStatus?: ServiceStatus;
  /** Delivery needs a separate confirmation step. */
  onRequestDelivery: (job: ServiceJob, note: string) => void;
}

export function UpdateStatusDialog({
  job,
  open,
  onOpenChange,
  defaultStatus,
  onRequestDelivery,
}: UpdateStatusDialogProps) {
  const initialTarget =
    defaultStatus && defaultStatus !== job.status ? defaultStatus : nextStatus(job.status) ?? job.status;
  const [target, setTarget] = useState<ServiceStatus>(initialTarget);
  const [note, setNote] = useState("");
  const [technicianId, setTechnicianId] = useState(job.technicianId ?? "");
  const [technicianError, setTechnicianError] = useState(false);
  const [pending, setPending] = useState(false);

  const needsTechnician = target !== "received" && !job.technicianId;
  const unchanged = target === job.status;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (unchanged) return;
    if (needsTechnician && !technicianId) {
      setTechnicianError(true);
      return;
    }
    if (target === "delivered") {
      onOpenChange(false);
      onRequestDelivery(job, note);
      return;
    }
    setPending(true);
    try {
      await jobService.changeStatus(job.id, target, {
        note,
        technicianId: needsTechnician ? technicianId : undefined,
      });
      toast.success(`${job.jobNumber} moved to ${STATUS_CONFIG[target].label}`);
      onOpenChange(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Update service status</DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-foreground">{job.jobNumber}</span>
              <span>is currently</span>
              <StatusBadge status={job.status} />
            </DialogDescription>
          </DialogHeader>

          <RadioGroup
            value={target}
            onValueChange={(value) => setTarget(value as ServiceStatus)}
            className="grid gap-2"
            aria-label="New status"
          >
            {STATUS_ORDER.map((status) => {
              const config = STATUS_CONFIG[status];
              const current = status === job.status;
              return (
                <label
                  key={status}
                  htmlFor={`status-${status}`}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50",
                    target === status && !current && "border-primary/50 bg-primary/5",
                    current && "cursor-not-allowed opacity-60",
                  )}
                >
                  <RadioGroupItem id={`status-${status}`} value={status} disabled={current} className="mt-0.5" />
                  <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", config.iconClassName)}>
                    <config.icon className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {config.label}
                      {current ? <span className="text-xs font-normal text-muted-foreground">(current)</span> : null}
                    </span>
                    <span className="block text-xs text-muted-foreground">{config.description}</span>
                  </span>
                </label>
              );
            })}
          </RadioGroup>

          {needsTechnician ? (
            <Field data-invalid={technicianError}>
              <FieldLabel htmlFor="status-technician">Assign technician</FieldLabel>
              <TechnicianSelect
                id="status-technician"
                value={technicianId}
                invalid={technicianError}
                onChange={(value) => {
                  setTechnicianId(value);
                  setTechnicianError(false);
                }}
              />
              <FieldDescription className={cn(technicianError && "text-destructive")}>
                {technicianError
                  ? "Select a technician before moving this job forward."
                  : "This job has no technician yet. Choose who will handle it."}
              </FieldDescription>
            </Field>
          ) : null}

          <Field>
            <FieldLabel htmlFor="status-note">
              {target === "delivered" ? "Delivery remarks" : "Note"}{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </FieldLabel>
            <Textarea
              id="status-note"
              value={note}
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                target === "ready"
                  ? "e.g. Replaced keyboard and tested all keys."
                  : target === "delivered"
                    ? "e.g. Collected by customer's brother with job card."
                    : "Add context for this status change"
              }
              className="min-h-20"
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || unchanged}>
              {pending ? <Spinner /> : null}
              {target === "delivered" ? (
                <>
                  Continue to delivery <ArrowRight />
                </>
              ) : (
                "Update status"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

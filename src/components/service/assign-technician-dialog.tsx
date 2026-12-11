"use client";

import { useState } from "react";
import { toast } from "sonner";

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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useTechnician } from "@/hooks/use-db";
import { getErrorMessage } from "@/services/api";
import { jobService } from "@/services/job.service";
import type { ServiceJob } from "@/types";

interface AssignTechnicianDialogProps {
  job: ServiceJob;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssignTechnicianDialog({ job, open, onOpenChange }: AssignTechnicianDialogProps) {
  const current = useTechnician(job.technicianId ?? undefined);
  const [technicianId, setTechnicianId] = useState(job.technicianId ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!technicianId) {
      setError("Select a technician.");
      return;
    }
    if (technicianId === job.technicianId) {
      setError("This technician is already assigned. Choose someone else to reassign.");
      return;
    }
    setPending(true);
    try {
      const updated = await jobService.assignTechnician(job.id, technicianId, note);
      toast.success(`${updated.jobNumber} assigned`, {
        description: "The technician assignment has been updated.",
      });
      onOpenChange(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{job.technicianId ? "Reassign technician" : "Assign technician"}</DialogTitle>
            <DialogDescription>
              {current
                ? `${job.jobNumber} is currently assigned to ${current.name}.`
                : `${job.jobNumber} has no technician assigned yet.`}
            </DialogDescription>
          </DialogHeader>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="assign-technician">Technician</FieldLabel>
            <TechnicianSelect
              id="assign-technician"
              value={technicianId}
              currentId={job.technicianId}
              invalid={Boolean(error)}
              onChange={(value) => {
                setTechnicianId(value);
                setError(null);
              }}
            />
            <FieldError>{error}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="assign-note">
              Note <span className="font-normal text-muted-foreground">(optional)</span>
            </FieldLabel>
            <Textarea
              id="assign-note"
              value={note}
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
              placeholder="e.g. Reassigned for motherboard-level repair."
              className="min-h-16"
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Spinner /> : null}
              {job.technicianId ? "Reassign" : "Assign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

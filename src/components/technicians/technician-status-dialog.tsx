"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useJobs } from "@/hooks/use-db";
import { getErrorMessage } from "@/services/api";
import { technicianService } from "@/services/technician.service";
import type { Technician } from "@/types";

interface TechnicianStatusDialogProps {
  technician: Technician | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Confirms activating or deactivating a technician. */
export function TechnicianStatusDialog({ technician, open, onOpenChange }: TechnicianStatusDialogProps) {
  const jobs = useJobs();
  const activeJobs = technician
    ? jobs.filter((job) => job.technicianId === technician.id && job.status !== "delivered").length
    : 0;
  const deactivating = technician?.status === "active";

  async function handleConfirm() {
    if (!technician) return;
    try {
      const updated = await technicianService.setStatus(technician.id, deactivating ? "inactive" : "active");
      toast.success(`${updated.name} is now ${updated.status}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={deactivating ? `Deactivate ${technician?.name}?` : `Activate ${technician?.name}?`}
      description={
        deactivating
          ? "Inactive technicians cannot be assigned new jobs. Their service history is kept."
          : "The technician will be available for new job assignments again."
      }
      confirmLabel={deactivating ? "Deactivate" : "Activate"}
      destructive={deactivating}
      onConfirm={handleConfirm}
    >
      {deactivating && activeJobs > 0 ? (
        <p className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm">
          {technician?.name} still has <span className="font-medium">{activeJobs} active job{activeJobs === 1 ? "" : "s"}</span>.
          They stay assigned — consider reassigning them from the job details page.
        </p>
      ) : null}
    </ConfirmDialog>
  );
}

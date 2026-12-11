"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AddNoteDialog } from "@/components/service/add-note-dialog";
import { AssignTechnicianDialog } from "@/components/service/assign-technician-dialog";
import { DeliverJobDialog } from "@/components/service/deliver-job-dialog";
import { UpdateStatusDialog } from "@/components/service/update-status-dialog";
import { STATUS_CONFIG } from "@/lib/constants";
import { getErrorMessage } from "@/services/api";
import { jobService } from "@/services/job.service";
import type { ServiceJob, ServiceStatus } from "@/types";
import { nextStatus } from "@/utils/metrics";

interface JobActions {
  /** Open the status dialog, optionally preselecting a target status. */
  updateStatus: (job: ServiceJob, target?: ServiceStatus) => void;
  /** Ask for delivery confirmation, then close the job. */
  markDelivered: (job: ServiceJob, note?: string) => void;
  assignTechnician: (job: ServiceJob) => void;
  addNote: (job: ServiceJob) => void;
  /** Move to the next status in one click (confirming delivery). */
  advance: (job: ServiceJob) => void;
  printJobCard: (jobId: string, options?: { autoPrint?: boolean }) => void;
}

type DialogState =
  | { kind: "status"; job: ServiceJob; target?: ServiceStatus; key: number }
  | { kind: "deliver"; job: ServiceJob; note?: string; key: number }
  | { kind: "assign"; job: ServiceJob; key: number }
  | { kind: "note"; job: ServiceJob; key: number };

type DialogRequest = DialogState extends infer T ? (T extends unknown ? Omit<T, "key"> : never) : never;

const JobActionsContext = createContext<JobActions | null>(null);

/**
 * Hosts the job workflow dialogs once for the whole app, so every screen
 * (details, tables, quick actions) shares the same confirmation flow.
 */
export function JobActionsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback((state: DialogRequest) => {
    setDialog({ ...state, key: Date.now() } as DialogState);
    setOpen(true);
  }, []);

  const actions = useMemo<JobActions>(
    () => ({
      updateStatus: (job, target) => show({ kind: "status", job, target }),
      markDelivered: (job, note) => show({ kind: "deliver", job, note }),
      assignTechnician: (job) => show({ kind: "assign", job }),
      addNote: (job) => show({ kind: "note", job }),
      advance: (job) => {
        const target = nextStatus(job.status);
        if (!target) return;
        if (target === "delivered") {
          show({ kind: "deliver", job });
          return;
        }
        if (!job.technicianId) {
          show({ kind: "status", job, target });
          return;
        }
        toast.promise(jobService.changeStatus(job.id, target), {
          loading: `Updating ${job.jobNumber}…`,
          success: `${job.jobNumber} moved to ${STATUS_CONFIG[target].label}`,
          error: (error) => getErrorMessage(error),
        });
      },
      printJobCard: (jobId, options) =>
        router.push(`/print/job-card/${jobId}${options?.autoPrint ? "?autoprint=1" : ""}`),
    }),
    [router, show],
  );

  return (
    <JobActionsContext.Provider value={actions}>
      {children}
      {dialog?.kind === "status" ? (
        <UpdateStatusDialog
          key={dialog.key}
          job={dialog.job}
          defaultStatus={dialog.target}
          open={open}
          onOpenChange={setOpen}
          onRequestDelivery={(job, note) => {
            // Let the status dialog close before the confirmation opens.
            setTimeout(() => show({ kind: "deliver", job, note }), 120);
          }}
        />
      ) : null}
      {dialog?.kind === "deliver" ? (
        <DeliverJobDialog key={dialog.key} job={dialog.job} note={dialog.note} open={open} onOpenChange={setOpen} />
      ) : null}
      {dialog?.kind === "assign" ? (
        <AssignTechnicianDialog key={dialog.key} job={dialog.job} open={open} onOpenChange={setOpen} />
      ) : null}
      {dialog?.kind === "note" ? (
        <AddNoteDialog key={dialog.key} job={dialog.job} open={open} onOpenChange={setOpen} />
      ) : null}
    </JobActionsContext.Provider>
  );
}

export function useJobActions(): JobActions {
  const context = useContext(JobActionsContext);
  if (!context) throw new Error("useJobActions must be used inside <JobActionsProvider>.");
  return context;
}

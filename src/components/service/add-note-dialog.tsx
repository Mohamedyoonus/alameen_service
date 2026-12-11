"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { TextareaField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/services/api";
import { jobService } from "@/services/job.service";
import type { ServiceJob } from "@/types";

const noteSchema = z.object({
  text: z
    .string()
    .trim()
    .min(2, "Write at least a couple of characters")
    .max(500, "Keep the note under 500 characters"),
});
type NoteValues = z.infer<typeof noteSchema>;

interface AddNoteDialogProps {
  job: ServiceJob;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddNoteDialog({ job, open, onOpenChange }: AddNoteDialogProps) {
  const form = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { text: "" },
  });
  const pending = form.formState.isSubmitting;

  async function onSubmit(values: NoteValues) {
    try {
      await jobService.addNote(job.id, values.text);
      toast.success("Service note added");
      form.reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>Add service note</DialogTitle>
            <DialogDescription>
              Notes appear on the job timeline for {job.jobNumber}. They are for internal use and are not printed on the
              job card.
            </DialogDescription>
          </DialogHeader>
          <TextareaField
            control={form.control}
            name="text"
            label="Note"
            required
            maxLength={500}
            autoFocus
            placeholder="e.g. Diagnosed faulty charging IC. Waiting for replacement part."
            className="[&_textarea]:min-h-28"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Spinner /> : null}
              Add note
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { TextField, TextareaField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useDb, useSettings } from "@/hooks/use-db";
import { jobCardSettingsSchema, type JobCardSettingsValues } from "@/schemas/settings.schema";
import { getErrorMessage } from "@/services/api";
import { settingsService } from "@/services/settings.service";
import { formatJobNumber } from "@/utils/ids";

export function JobCardSettings() {
  const { jobCard } = useSettings();
  const nextSequence = useDb((db) => db.counters.job + 1);

  const form = useForm<JobCardSettingsValues>({
    resolver: zodResolver(jobCardSettingsSchema),
    defaultValues: {
      prefix: jobCard.prefix,
      includeYear: jobCard.includeYear,
      showTechnician: jobCard.showTechnician,
      terms: jobCard.terms,
      footerNote: jobCard.footerNote,
    },
    mode: "onChange",
  });
  const prefix = useWatch({ control: form.control, name: "prefix" });
  const includeYear = useWatch({ control: form.control, name: "includeYear" });
  const preview = formatJobNumber(prefix || "JOB", includeYear, new Date().getFullYear(), nextSequence);

  async function onSubmit(values: JobCardSettingsValues) {
    try {
      const saved = await settingsService.updateJobCard(values);
      form.reset({ ...values, prefix: saved.jobCard.prefix });
      toast.success("Job card settings saved", { description: `Next job number: ${preview}` });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="contents">
        <CardHeader>
          <CardTitle>Job card settings</CardTitle>
          <CardDescription>Control job numbering and what appears on the printed service receipt.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                control={form.control}
                name="prefix"
                label="Job number prefix"
                required
                maxLength={6}
                className="[&_input]:uppercase"
                description="Letters and numbers only, up to 6 characters."
              />
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Next job number preview</p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-tight">{preview}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Numbers keep counting up, so changing the prefix never creates duplicates.
                </p>
              </div>
            </div>

            <Controller
              control={form.control}
              name="includeYear"
              render={({ field }) => (
                <Field orientation="horizontal" className="rounded-lg border p-3">
                  <FieldContent>
                    <FieldLabel htmlFor="include-year">Include year in job number</FieldLabel>
                    <FieldDescription>e.g. SC-2026-0031 instead of SC-00031.</FieldDescription>
                  </FieldContent>
                  <Switch id="include-year" checked={field.value} onCheckedChange={field.onChange} />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="showTechnician"
              render={({ field }) => (
                <Field orientation="horizontal" className="rounded-lg border p-3">
                  <FieldContent>
                    <FieldLabel htmlFor="show-technician">Show assigned technician on job card</FieldLabel>
                    <FieldDescription>Hide it if you prefer not to share staff names with customers.</FieldDescription>
                  </FieldContent>
                  <Switch id="show-technician" checked={field.value} onCheckedChange={field.onChange} />
                </Field>
              )}
            />

            <TextareaField
              control={form.control}
              name="terms"
              label="Terms and conditions"
              maxLength={2000}
              description="One condition per line. They are numbered automatically on the job card."
              className="[&_textarea]:min-h-44"
            />
            <TextField control={form.control} name="footerNote" label="Footer note" maxLength={200} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button
            type="button"
            variant="outline"
            disabled={!form.formState.isDirty || form.formState.isSubmitting}
            onClick={() => form.reset()}
          >
            Discard
          </Button>
          <Button type="submit" disabled={!form.formState.isDirty || form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Spinner /> : <Save />}
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

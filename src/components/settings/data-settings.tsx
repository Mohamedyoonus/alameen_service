"use client";

import { format } from "date-fns";
import { Database, FileDown, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDb } from "@/hooks/use-db";
import { getDb } from "@/lib/db";
import { getErrorMessage } from "@/services/api";
import { settingsService } from "@/services/settings.service";

export function DataSettings() {
  const customers = useDb((db) => db.customers.length);
  const technicians = useDb((db) => db.technicians.length);
  const jobs = useDb((db) => db.jobs.length);
  const [confirmReset, setConfirmReset] = useState(false);

  function exportBackup() {
    const { users, ...data } = getDb();
    // Never include mock passwords in a shared file.
    const safe = {
      ...data,
      users: users.map(({ id, username, name, email, phone, role }) => ({ id, username, name, email, phone, role })),
    };
    const blob = new Blob([JSON.stringify(safe, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `service-center-backup-${format(new Date(), "yyyy-MM-dd")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Backup downloaded");
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Data &amp; storage</CardTitle>
          <CardDescription>
            In this frontend preview all records are stored in your browser&apos;s local storage. They will move to the
            backend database once the API is connected.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Customers", value: customers },
              { label: "Technicians", value: technicians },
              { label: "Service jobs", value: jobs },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 rounded-lg border p-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Database className="size-4" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-lg font-semibold">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">Download a backup</p>
              <p className="text-sm text-muted-foreground">Export every record as a JSON file (passwords are excluded).</p>
            </div>
            <Button variant="outline" onClick={exportBackup}>
              <FileDown /> Download JSON
            </Button>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-destructive">Reset demo data</p>
              <p className="text-sm text-muted-foreground">
                Replace everything with the original sample data: 20 customers, 8 technicians and 30 service jobs.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setConfirmReset(true)}>
              <RotateCcw /> Reset data
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset all demo data?"
        description="All customers, technicians, service jobs and settings you changed will be replaced with the sample data. Your login session stays active. This cannot be undone."
        confirmLabel="Reset data"
        destructive
        onConfirm={async () => {
          try {
            await settingsService.resetDemoData();
            toast.success("Demo data restored");
          } catch (error) {
            toast.error(getErrorMessage(error));
            throw error;
          }
        }}
      />
    </>
  );
}

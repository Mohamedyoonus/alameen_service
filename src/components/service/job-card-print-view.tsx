"use client";

import { ArrowLeft, Printer, SearchX } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { JobCard } from "@/components/service/job-card";
import { Button } from "@/components/ui/button";
import { useCustomer, useJob, useSettings, useTechnician } from "@/hooks/use-db";

export function JobCardPrintView() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const job = useJob(id);
  const customer = useCustomer(job?.customerId);
  const technician = useTechnician(job?.technicianId ?? undefined);
  const settings = useSettings();
  const [printedAt] = useState(() => new Date());
  const autoPrinted = useRef(false);

  const autoPrint = searchParams.get("autoprint") === "1";

  useEffect(() => {
    if (!job || !autoPrint || autoPrinted.current) return;
    autoPrinted.current = true;
    // Give the logo and fonts a moment to render before opening the dialog.
    const timer = window.setTimeout(() => window.print(), 500);
    return () => window.clearTimeout(timer);
  }, [job, autoPrint]);

  if (!job) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <EmptyState
            icon={SearchX}
            title="Job card not found"
            description="The service job may have been removed, or the link is incorrect."
            action={
              <Button asChild>
                <Link href="/service">Back to service jobs</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const receptionist = job.statusHistory[0]?.changedBy ?? "Front desk";

  return (
    <>
      <div className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Button variant="ghost" asChild>
            <Link href={`/service/${job.id}`}>
              <ArrowLeft /> Back to job
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <p className="hidden text-xs text-muted-foreground sm:block">A4 · set margins to “Default” or “None”</p>
            <Button onClick={() => window.print()}>
              <Printer /> Print job card
            </Button>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto px-4 py-8 print:overflow-visible print:p-0">
        <JobCard
          job={job}
          customer={customer}
          technician={technician}
          settings={settings}
          receptionist={receptionist}
          printedAt={printedAt}
        />
      </div>
    </>
  );
}

"use client";

import { format } from "date-fns";
import { CircleCheckBig, Download, FilePlus, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import {
  ResetFiltersButton,
  StatusTabs,
  TechnicianFilter,
  applyJobFilters,
  exportJobsCsv,
  type StatusFilter,
  type TechnicianFilterValue,
} from "@/components/service/job-filters";
import { JobsTable } from "@/components/service/jobs-table";
import { Button } from "@/components/ui/button";
import { useJobRows } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { OVERDUE_DAYS, PENDING_STATUSES, PICKUP_REMINDER_DAYS, UNSTARTED_ALERT_DAYS } from "@/lib/constants";
import { daysBetween } from "@/utils/date";
import { countByStatus, getStatusTimestamp } from "@/utils/metrics";

const STATUS_OPTIONS: StatusFilter[] = ["all", ...PENDING_STATUSES];

export function PendingServicesView() {
  const allRows = useJobRows();
  const { pattern } = useDateFormat();
  const pending = useMemo(() => allRows.filter((job) => job.status !== "delivered"), [allRows]);

  const [status, setStatus] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [technician, setTechnician] = useState<TechnicianFilterValue>("all");

  const withoutStatus = useMemo(() => applyJobFilters(pending, { query, technician }), [pending, query, technician]);
  const filtered = useMemo(
    () => (status === "all" ? withoutStatus : withoutStatus.filter((job) => job.status === status)),
    [withoutStatus, status],
  );
  const counts = useMemo(() => ({ all: withoutStatus.length, ...countByStatus(withoutStatus) }), [withoutStatus]);

  const attention = useMemo(() => {
    const now = new Date();
    let unstarted = 0;
    let overdue = 0;
    let pickup = 0;
    for (const job of pending) {
      if (job.status === "received" && daysBetween(job.receivedAt, now) >= UNSTARTED_ALERT_DAYS) unstarted += 1;
      if (job.status === "in_progress" && daysBetween(job.receivedAt, now) >= OVERDUE_DAYS) overdue += 1;
      if (job.status === "ready") {
        const readyAt = getStatusTimestamp(job, "ready");
        if (readyAt && daysBetween(readyAt, now) >= PICKUP_REMINDER_DAYS) pickup += 1;
      }
    }
    return { unstarted, overdue, pickup, total: unstarted + overdue + pickup };
  }, [pending]);

  const filtersActive = query !== "" || technician !== "all";

  function handleExport() {
    if (filtered.length === 0) {
      toast.info("There are no pending jobs to export with the current filters.");
      return;
    }
    exportJobsCsv(`pending-services-${format(new Date(), "yyyy-MM-dd")}`, filtered, pattern);
    toast.success(`Exported ${filtered.length} pending job${filtered.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <>
      <PageHeader
        description="Jobs that have not been delivered yet. Use the quick actions to move each job to its next stage."
        actions={
          <>
            <Button variant="outline" onClick={handleExport}>
              <Download /> Export CSV
            </Button>
            <Button asChild>
              <Link href="/service/new">
                <FilePlus /> New Service
              </Link>
            </Button>
          </>
        }
      />

      {attention.total > 0 ? (
        <div className="flex flex-col gap-2 rounded-xl border border-warning/30 bg-warning/5 px-4 py-3 text-sm sm:flex-row sm:items-center">
          <span className="flex items-center gap-2 font-medium">
            <TriangleExclamationPoint className="size-4 text-warning" />
            {attention.total} job{attention.total === 1 ? " needs" : "s need"} attention
          </span>
          <span className="text-muted-foreground sm:ml-2">
            {[
              attention.unstarted ? `${attention.unstarted} not started after ${UNSTARTED_ALERT_DAYS}+ day` : null,
              attention.overdue ? `${attention.overdue} in progress over ${OVERDUE_DAYS} days` : null,
              attention.pickup ? `${attention.pickup} awaiting pickup over ${PICKUP_REMINDER_DAYS} days` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>
      ) : null}

      <div className="space-y-3">
        <StatusTabs value={status} onChange={setStatus} options={STATUS_OPTIONS} counts={counts} />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Job no., customer, mobile, device…" />
          <TechnicianFilter value={technician} onChange={setTechnician} />
          <ResetFiltersButton
            visible={filtersActive}
            onClick={() => {
              setQuery("");
              setTechnician("all");
            }}
          />
        </div>
      </div>

      <JobsTable
        rows={filtered}
        totalCount={pending.length}
        resetKey={[status, query, technician].join("|")}
        columns={["jobNumber", "receivedAt", "customerWithMobile", "brandModel", "technician", "status", "age"]}
        actions="pending"
        initialSorting={[{ id: "receivedAt", desc: false }]}
        emptyState={
          pending.length === 0 ? (
            <EmptyState
              icon={CircleCheckBig}
              title="No pending services"
              description="Every job has been delivered. New jobs will appear here until they are handed over."
            />
          ) : (
            <EmptyState
              icon={CircleCheckBig}
              title="No matching pending jobs"
              description="Try another search or technician filter."
            />
          )
        }
      />
    </>
  );
}

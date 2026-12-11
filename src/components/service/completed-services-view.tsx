"use client";

import { format } from "date-fns";
import { Download, PackageCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DateRangeFilter, EMPTY_RANGE, type DateRangeValue } from "@/components/shared/date-range-filter";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatCard } from "@/components/shared/stat-card";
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
import { STATUS_CONFIG } from "@/lib/constants";
import { averageOf, countByStatus, getTurnaroundDays } from "@/utils/metrics";

const STATUS_OPTIONS: StatusFilter[] = ["all", "ready", "delivered"];

function parseTab(value: string | null): StatusFilter {
  return value === "ready" || value === "delivered" ? value : "all";
}

export function CompletedServicesView() {
  const allRows = useJobRows();
  const { pattern } = useDateFormat();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const completed = useMemo(
    () => allRows.filter((job) => job.status === "ready" || job.status === "delivered"),
    [allRows],
  );

  const [status, setStatus] = useState<StatusFilter>(() => parseTab(tabParam));
  const [query, setQuery] = useState("");
  const [technician, setTechnician] = useState<TechnicianFilterValue>("all");
  const [range, setRange] = useState<DateRangeValue>(EMPTY_RANGE);

  const [lastTab, setLastTab] = useState(tabParam);
  if (tabParam !== lastTab) {
    setLastTab(tabParam);
    setStatus(parseTab(tabParam));
  }

  const dateField = status === "delivered" ? "deliveredAt" : "completedAt";
  const withoutStatus = useMemo(
    () => applyJobFilters(completed, { query, technician, range, dateField }),
    [completed, query, technician, range, dateField],
  );
  const filtered = useMemo(
    () => (status === "all" ? withoutStatus : withoutStatus.filter((job) => job.status === status)),
    [withoutStatus, status],
  );
  const counts = useMemo(() => ({ all: withoutStatus.length, ...countByStatus(withoutStatus) }), [withoutStatus]);
  const averageTurnaround = averageOf(completed.map(getTurnaroundDays));
  const totals = countByStatus(completed);

  const filtersActive = query !== "" || technician !== "all" || Boolean(range.from || range.to);

  function changeStatus(next: StatusFilter) {
    setStatus(next);
    window.history.replaceState(null, "", next === "all" ? "/completed-services" : `/completed-services?tab=${next}`);
    setLastTab(next === "all" ? null : next);
  }

  function handleExport() {
    if (filtered.length === 0) {
      toast.info("There are no completed jobs to export with the current filters.");
      return;
    }
    exportJobsCsv(`completed-services-${format(new Date(), "yyyy-MM-dd")}`, filtered, pattern);
    toast.success(`Exported ${filtered.length} job${filtered.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <>
      <PageHeader
        description="Repairs that are finished — waiting for pickup or already handed over to the customer."
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download /> Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Ready for delivery"
          value={totals.ready}
          icon={STATUS_CONFIG.ready.icon}
          iconClassName={STATUS_CONFIG.ready.iconClassName}
          hint="Waiting for customer pickup"
        />
        <StatCard
          label="Delivered"
          value={totals.delivered}
          icon={STATUS_CONFIG.delivered.icon}
          iconClassName={STATUS_CONFIG.delivered.iconClassName}
          hint="Handed over to customers"
        />
        <StatCard
          label="Average turnaround"
          value={averageTurnaround !== null ? `${averageTurnaround} days` : "—"}
          icon={PackageCheck}
          hint="From receipt to delivery"
        />
      </div>

      <div className="space-y-3">
        <StatusTabs value={status} onChange={changeStatus} options={STATUS_OPTIONS} counts={counts} />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Job no., customer, mobile, device…" />
          <TechnicianFilter value={technician} onChange={setTechnician} />
          <DateRangeFilter
            value={range}
            onChange={setRange}
            label={status === "delivered" ? "Delivered" : "Completed"}
          />
          <ResetFiltersButton
            visible={filtersActive}
            onClick={() => {
              setQuery("");
              setTechnician("all");
              setRange(EMPTY_RANGE);
            }}
          />
        </div>
      </div>

      <JobsTable
        // Columns differ per tab, so remount to reset sorting to a column that exists.
        key={status}
        rows={filtered}
        totalCount={completed.length}
        resetKey={[status, query, technician, range.from, range.to].join("|")}
        columns={
          status === "ready"
            ? ["jobNumber", "customerWithMobile", "brandModel", "technician", "completedAt", "status"]
            : status === "delivered"
              ? ["jobNumber", "customerWithMobile", "brandModel", "technician", "deliveredAt", "turnaround"]
              : ["jobNumber", "customerWithMobile", "brandModel", "technician", "completedAt", "deliveredAt", "status"]
        }
        actions="completed"
        initialSorting={[{ id: status === "delivered" ? "deliveredAt" : "completedAt", desc: status !== "ready" }]}
        emptyState={
          <EmptyState
            icon={PackageCheck}
            title={completed.length === 0 ? "No completed services yet" : "No matching jobs"}
            description={
              completed.length === 0
                ? "Jobs appear here once they are marked Ready for Delivery."
                : "Try another search, technician or date range."
            }
          />
        }
      />
    </>
  );
}

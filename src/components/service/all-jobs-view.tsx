"use client";

import { format } from "date-fns";
import { Download, FilePlus, SearchX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DateRangeFilter, EMPTY_RANGE, type DateRangeValue } from "@/components/shared/date-range-filter";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import {
  DeviceFilterSelect,
  ResetFiltersButton,
  SearchFieldSelect,
  StatusTabs,
  TechnicianFilter,
  applyJobFilters,
  exportJobsCsv,
  type DeviceFilter,
  type SearchField,
  type StatusFilter,
  type TechnicianFilterValue,
} from "@/components/service/job-filters";
import { JobsTable } from "@/components/service/jobs-table";
import { Button } from "@/components/ui/button";
import { useJobRows } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { STATUS_ORDER } from "@/lib/constants";
import type { ServiceStatus } from "@/types";
import { countByStatus } from "@/utils/metrics";

const STATUS_OPTIONS: StatusFilter[] = ["all", ...STATUS_ORDER];

function parseStatus(value: string | null): StatusFilter {
  return value && (STATUS_ORDER as string[]).includes(value) ? (value as ServiceStatus) : "all";
}

export function AllJobsView() {
  const rows = useJobRows();
  const { pattern } = useDateFormat();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");

  const [status, setStatus] = useState<StatusFilter>(() => parseStatus(statusParam));
  const [query, setQuery] = useState("");
  const [searchField, setSearchField] = useState<SearchField>("all");
  const [technician, setTechnician] = useState<TechnicianFilterValue>("all");
  const [device, setDevice] = useState<DeviceFilter>("all");
  const [range, setRange] = useState<DateRangeValue>(EMPTY_RANGE);

  // Follow ?status= when the URL changes while this screen stays mounted.
  const [lastStatusParam, setLastStatusParam] = useState(statusParam);
  if (statusParam !== lastStatusParam) {
    setLastStatusParam(statusParam);
    setStatus(parseStatus(statusParam));
  }

  const withoutStatus = useMemo(
    () => applyJobFilters(rows, { query, searchField, technician, device, range }),
    [rows, query, searchField, technician, device, range],
  );
  const filtered = useMemo(
    () => (status === "all" ? withoutStatus : withoutStatus.filter((job) => job.status === status)),
    [withoutStatus, status],
  );
  const counts = useMemo(() => ({ all: withoutStatus.length, ...countByStatus(withoutStatus) }), [withoutStatus]);

  const filtersActive =
    query !== "" || searchField !== "all" || technician !== "all" || device !== "all" || Boolean(range.from || range.to);
  const resetKey = [status, query, searchField, technician, device, range.from, range.to].join("|");

  function resetFilters() {
    setQuery("");
    setSearchField("all");
    setTechnician("all");
    setDevice("all");
    setRange(EMPTY_RANGE);
  }

  function changeStatus(next: StatusFilter) {
    setStatus(next);
    const url = next === "all" ? "/service" : `/service?status=${next}`;
    window.history.replaceState(null, "", url);
    setLastStatusParam(next === "all" ? null : next);
  }

  function handleExport() {
    if (filtered.length === 0) {
      toast.info("There are no jobs to export with the current filters.");
      return;
    }
    exportJobsCsv(`service-jobs-${format(new Date(), "yyyy-MM-dd")}`, filtered, pattern);
    toast.success(`Exported ${filtered.length} service job${filtered.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <>
      <PageHeader
        description="Search, filter and manage every service job registered at the center."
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

      <div className="space-y-3">
        <StatusTabs value={status} onChange={changeStatus} options={STATUS_OPTIONS} counts={counts} />
        <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="flex gap-2">
            <SearchFieldSelect value={searchField} onChange={setSearchField} />
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={
                searchField === "jobNumber"
                  ? "Search by job number…"
                  : searchField === "customer"
                    ? "Search by customer name…"
                    : searchField === "mobile"
                      ? "Search by mobile number…"
                      : "Job no., customer, mobile, device…"
              }
              className="flex-1 sm:w-72 sm:flex-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <TechnicianFilter value={technician} onChange={setTechnician} />
            <DeviceFilterSelect value={device} onChange={setDevice} />
            <DateRangeFilter value={range} onChange={setRange} label="Received" className="col-span-2" />
            <ResetFiltersButton visible={filtersActive} onClick={resetFilters} />
          </div>
        </div>
      </div>

      <JobsTable
        rows={filtered}
        totalCount={rows.length}
        resetKey={resetKey}
        columns={["jobNumber", "receivedAt", "customer", "mobile", "deviceType", "brandModel", "technician", "status"]}
        actions="full"
        emptyState={
          <EmptyState
            icon={SearchX}
            title="No service jobs found"
            description={
              rows.length === 0
                ? "Create the first service job to get started."
                : "Try a different search term or clear some filters."
            }
            action={
              rows.length === 0 ? (
                <Button asChild>
                  <Link href="/service/new">
                    <FilePlus /> New Service
                  </Link>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    resetFilters();
                    changeStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        }
      />
    </>
  );
}

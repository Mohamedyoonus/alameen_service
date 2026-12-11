"use client";

import { RotateCcw } from "lucide-react";

import type { DateRangeValue } from "@/components/shared/date-range-filter";
import { rangeToDates } from "@/components/shared/date-range-filter";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTechnicians } from "@/hooks/use-db";
import { DEVICE_TYPE_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DeviceType, JobRow, ServiceStatus } from "@/types";
import { exportCsv } from "@/utils/csv";
import { formatDate, isWithinRange } from "@/utils/date";
import { matchesQuery } from "@/utils/format";
import { getCompletedAt, getDeliveredAt } from "@/utils/metrics";

export type SearchField = "all" | "jobNumber" | "customer" | "mobile";
export type StatusFilter = ServiceStatus | "all";
export type TechnicianFilterValue = "all" | "unassigned" | string;
export type DeviceFilter = DeviceType | "all";
export type DateField = "receivedAt" | "completedAt" | "deliveredAt";

export interface JobFilterState {
  query: string;
  searchField: SearchField;
  status: StatusFilter;
  technician: TechnicianFilterValue;
  device: DeviceFilter;
  range: DateRangeValue;
  dateField: DateField;
}

export function applyJobFilters(rows: JobRow[], filters: Partial<JobFilterState>): JobRow[] {
  const { query = "", searchField = "all", status = "all", technician = "all", device = "all" } = filters;
  const range = filters.range ? rangeToDates(filters.range) : { from: null, to: null };
  const dateField = filters.dateField ?? "receivedAt";

  return rows.filter((job) => {
    if (status !== "all" && job.status !== status) return false;
    if (technician === "unassigned" && job.technicianId) return false;
    if (technician !== "all" && technician !== "unassigned" && job.technicianId !== technician) return false;
    if (device !== "all" && job.device.type !== device) return false;

    if (range.from || range.to) {
      const value =
        dateField === "receivedAt" ? job.receivedAt : dateField === "completedAt" ? getCompletedAt(job) : getDeliveredAt(job);
      if (!value || !isWithinRange(value, range.from, range.to)) return false;
    }

    if (query.trim()) {
      switch (searchField) {
        case "jobNumber":
          return matchesQuery(query, job.jobNumber);
        case "customer":
          return matchesQuery(query, job.customerName);
        case "mobile":
          return matchesQuery(query, job.customerMobile);
        default:
          return matchesQuery(
            query,
            job.jobNumber,
            job.customerName,
            job.customerMobile,
            job.deviceLabel,
            job.device.serialNumber,
            job.technicianName,
          );
      }
    }
    return true;
  });
}

export const SEARCH_FIELD_LABELS: Record<SearchField, string> = {
  all: "All fields",
  jobNumber: "Job number",
  customer: "Customer",
  mobile: "Mobile",
};

export function SearchFieldSelect({ value, onChange }: { value: SearchField; onChange: (value: SearchField) => void }) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as SearchField)}>
      <SelectTrigger className="w-full bg-card sm:w-36" aria-label="Search in">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(SEARCH_FIELD_LABELS) as SearchField[]).map((key) => (
          <SelectItem key={key} value={key}>
            {SEARCH_FIELD_LABELS[key]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TechnicianFilter({
  value,
  onChange,
  className,
}: {
  value: TechnicianFilterValue;
  onChange: (value: TechnicianFilterValue) => void;
  className?: string;
}) {
  const technicians = useTechnicians();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={cn("w-full bg-card sm:w-48", className)} aria-label="Filter by technician">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value="all">All technicians</SelectItem>
        <SelectItem value="unassigned">Unassigned</SelectItem>
        <SelectSeparator />
        {technicians.map((technician) => (
          <SelectItem key={technician.id} value={technician.id}>
            {technician.name}
            {technician.status === "inactive" ? " (inactive)" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DeviceFilterSelect({ value, onChange }: { value: DeviceFilter; onChange: (value: DeviceFilter) => void }) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as DeviceFilter)}>
      <SelectTrigger className="w-full bg-card sm:w-36" aria-label="Filter by device type">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All devices</SelectItem>
        <SelectItem value="laptop">{DEVICE_TYPE_CONFIG.laptop.label}</SelectItem>
        <SelectItem value="desktop">{DEVICE_TYPE_CONFIG.desktop.label}</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function ResetFiltersButton({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  if (!visible) return null;
  return (
    <Button variant="ghost" onClick={onClick} className="text-muted-foreground">
      <RotateCcw /> Reset
    </Button>
  );
}

interface StatusTabsProps {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  options: StatusFilter[];
  counts: Record<string, number>;
}

/** Segmented status filter with live counts. */
export function StatusTabs({ value, onChange, options, counts }: StatusTabsProps) {
  return (
    <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
      {options.map((option) => {
        const active = value === option;
        const label = option === "all" ? "All" : STATUS_CONFIG[option].shortLabel;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm whitespace-nowrap transition-colors",
              active ? "bg-card font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option !== "all" ? (
              <span aria-hidden className={cn("size-1.5 rounded-full", STATUS_CONFIG[option].dotClassName)} />
            ) : null}
            {label}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular",
                active ? "bg-primary/10 text-primary" : "bg-background/70 text-muted-foreground",
              )}
            >
              {counts[option] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** CSV export of service jobs (all columns useful for spreadsheets). */
export function exportJobsCsv(filename: string, rows: JobRow[], dateFormat: string) {
  exportCsv(filename, rows, [
    { header: "Job Number", value: (job) => job.jobNumber },
    { header: "Received Date", value: (job) => formatDate(job.receivedAt, dateFormat) },
    { header: "Customer", value: (job) => job.customerName },
    { header: "Mobile", value: (job) => job.customerMobile },
    { header: "Email", value: (job) => job.customerEmail },
    { header: "Device Type", value: (job) => DEVICE_TYPE_CONFIG[job.device.type].label },
    { header: "Brand", value: (job) => job.device.brand },
    { header: "Model", value: (job) => job.device.model },
    { header: "Serial Number", value: (job) => job.device.serialNumber },
    { header: "Technician", value: (job) => job.technicianName ?? "Unassigned" },
    { header: "Status", value: (job) => STATUS_CONFIG[job.status].label },
    { header: "Complaint", value: (job) => job.complaint },
    { header: "Accessories", value: (job) => [...job.device.accessories, job.device.otherAccessories].filter(Boolean).join("; ") },
    { header: "Completed On", value: (job) => { const at = getCompletedAt(job); return at ? formatDate(at, dateFormat) : ""; } },
    { header: "Delivered On", value: (job) => { const at = getDeliveredAt(job); return at ? formatDate(at, dateFormat) : ""; } },
  ]);
}

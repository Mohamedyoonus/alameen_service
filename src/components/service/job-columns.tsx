"use client";

import Link from "next/link";

import {
  SortableHeader,
  createDataTableColumns,
  type DataTableColumnDef,
} from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { JobRowActions, type JobActionsVariant } from "@/components/service/job-row-actions";
import { DEVICE_TYPE_CONFIG, OVERDUE_DAYS, PICKUP_REMINDER_DAYS, STATUS_ORDER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { JobRow } from "@/types";
import { daysBetween, formatDate, formatTime } from "@/utils/date";
import { getCompletedAt, getDeliveredAt, getTurnaroundDays } from "@/utils/metrics";

export type JobColumnKey =
  | "jobNumber"
  | "receivedAt"
  | "customer"
  | "customerWithMobile"
  | "mobile"
  | "deviceType"
  | "brandModel"
  | "technician"
  | "status"
  | "age"
  | "completedAt"
  | "deliveredAt"
  | "turnaround";

const column = createDataTableColumns<JobRow>();

function ageInDays(job: JobRow): number {
  return daysBetween(job.receivedAt, getDeliveredAt(job) ?? new Date());
}

export function buildJobColumns(
  keys: JobColumnKey[],
  options: { dateFormat: string; actions?: JobActionsVariant },
): DataTableColumnDef<JobRow>[] {
  const { dateFormat } = options;
  const all: Record<JobColumnKey, DataTableColumnDef<JobRow>> = {
    jobNumber: column.accessor("jobNumber", {
      header: ({ column: col }) => <SortableHeader column={col} title="Job No." />,
      sortFn: "alphanumeric",
      cell: ({ row }) => (
        <Link href={`/service/${row.original.id}`} className="font-medium whitespace-nowrap text-primary hover:underline">
          {row.original.jobNumber}
        </Link>
      ),
    }),
    receivedAt: column.accessor("receivedAt", {
      header: ({ column: col }) => <SortableHeader column={col} title="Received" />,
      sortFn: "basic",
      sortDescFirst: true,
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          <p>{formatDate(row.original.receivedAt, dateFormat)}</p>
          <p className="text-xs text-muted-foreground">{formatTime(row.original.receivedAt)}</p>
        </div>
      ),
    }),
    customer: column.accessor("customerName", {
      id: "customer",
      header: ({ column: col }) => <SortableHeader column={col} title="Customer" />,
      sortFn: "text",
      cell: ({ row }) => (
        <Link href={`/customers/${row.original.customerId}`} className="block max-w-40 truncate font-medium hover:underline">
          {row.original.customerName}
        </Link>
      ),
    }),
    customerWithMobile: column.accessor("customerName", {
      id: "customerWithMobile",
      header: ({ column: col }) => <SortableHeader column={col} title="Customer" />,
      sortFn: "text",
      cell: ({ row }) => (
        <div className="min-w-0">
          <Link href={`/customers/${row.original.customerId}`} className="block max-w-40 truncate font-medium hover:underline">
            {row.original.customerName}
          </Link>
          <p className="text-xs text-muted-foreground">{row.original.customerMobile}</p>
        </div>
      ),
    }),
    mobile: column.accessor("customerMobile", {
      id: "mobile",
      header: "Mobile",
      enableSorting: false,
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => <span className="whitespace-nowrap tabular">{row.original.customerMobile}</span>,
    }),
    deviceType: column.accessor((row) => row.device.type, {
      id: "deviceType",
      header: ({ column: col }) => <SortableHeader column={col} title="Device" />,
      sortFn: "text",
      meta: { className: "hidden xl:table-cell" },
      cell: ({ row }) => {
        const config = DEVICE_TYPE_CONFIG[row.original.device.type];
        return (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
            <config.icon className="size-4" aria-hidden />
            <span className="text-foreground">{config.label}</span>
          </span>
        );
      },
    }),
    brandModel: column.accessor("deviceLabel", {
      id: "brandModel",
      header: ({ column: col }) => <SortableHeader column={col} title="Brand / Model" />,
      sortFn: "text",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => (
        <div className="max-w-44 min-w-0">
          <p className="truncate font-medium">{row.original.device.brand}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.device.model}</p>
        </div>
      ),
    }),
    technician: column.accessor((row) => row.technicianName ?? "", {
      id: "technician",
      header: ({ column: col }) => <SortableHeader column={col} title="Technician" />,
      sortFn: "text",
      meta: { className: "hidden xl:table-cell" },
      cell: ({ row }) =>
        row.original.technicianName ? (
          <span className="whitespace-nowrap">{row.original.technicianName}</span>
        ) : (
          <span className="text-muted-foreground italic">Unassigned</span>
        ),
    }),
    status: column.accessor((row) => STATUS_ORDER.indexOf(row.status), {
      id: "status",
      header: ({ column: col }) => <SortableHeader column={col} title="Status" />,
      sortFn: "basic",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    }),
    age: column.accessor((row) => ageInDays(row), {
      id: "age",
      header: ({ column: col }) => <SortableHeader column={col} title="Age" />,
      sortFn: "basic",
      sortDescFirst: true,
      meta: { className: "hidden sm:table-cell" },
      cell: ({ row }) => {
        const days = ageInDays(row.original);
        const late =
          (row.original.status === "in_progress" && days >= OVERDUE_DAYS) ||
          (row.original.status === "received" && days >= 2);
        return (
          <span className={cn("whitespace-nowrap tabular", late ? "font-medium text-warning" : "text-muted-foreground")}>
            {days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"}`}
          </span>
        );
      },
    }),
    completedAt: column.accessor((row) => getCompletedAt(row) ?? "", {
      id: "completedAt",
      header: ({ column: col }) => <SortableHeader column={col} title="Completed" />,
      sortFn: "basic",
      sortDescFirst: true,
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => {
        const completedAt = getCompletedAt(row.original);
        if (!completedAt) return <span className="text-muted-foreground">—</span>;
        const waiting = row.original.status === "ready" ? daysBetween(completedAt) : 0;
        return (
          <div className="whitespace-nowrap">
            <p>{formatDate(completedAt, dateFormat)}</p>
            {row.original.status === "ready" ? (
              <p className={cn("text-xs", waiting >= PICKUP_REMINDER_DAYS ? "font-medium text-warning" : "text-muted-foreground")}>
                {waiting === 0 ? "Waiting since today" : `Waiting ${waiting} day${waiting === 1 ? "" : "s"}`}
              </p>
            ) : null}
          </div>
        );
      },
    }),
    deliveredAt: column.accessor((row) => getDeliveredAt(row) ?? "", {
      id: "deliveredAt",
      header: ({ column: col }) => <SortableHeader column={col} title="Delivered" />,
      sortFn: "basic",
      sortDescFirst: true,
      cell: ({ row }) => {
        const deliveredAt = getDeliveredAt(row.original);
        return deliveredAt ? (
          <div className="whitespace-nowrap">
            <p>{formatDate(deliveredAt, dateFormat)}</p>
            <p className="text-xs text-muted-foreground">{formatTime(deliveredAt)}</p>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    }),
    turnaround: column.accessor((row) => getTurnaroundDays(row) ?? -1, {
      id: "turnaround",
      header: ({ column: col }) => <SortableHeader column={col} title="Turnaround" />,
      sortFn: "basic",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => {
        const days = getTurnaroundDays(row.original);
        return days === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <span className="tabular">{days} days</span>
        );
      },
    }),
  };

  const columns = keys.map((key) => all[key]);
  if (options.actions) {
    const variant = options.actions;
    columns.push(
      column.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        meta: { className: "w-px text-right" },
        cell: ({ row }) => <JobRowActions job={row.original} variant={variant} />,
      }),
    );
  }
  return columns;
}

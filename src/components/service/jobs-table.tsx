"use client";

import type { SortingState } from "@tanstack/react-table";
import { useMemo, type ReactNode } from "react";

import { DataTable } from "@/components/shared/data-table";
import { buildJobColumns, type JobColumnKey } from "@/components/service/job-columns";
import type { JobActionsVariant } from "@/components/service/job-row-actions";
import { useDateFormat } from "@/hooks/use-date-format";
import type { JobRow } from "@/types";

interface JobsTableProps {
  rows: JobRow[];
  columns: JobColumnKey[];
  actions?: JobActionsVariant;
  resetKey?: string;
  emptyState?: ReactNode;
  totalCount?: number;
  initialSorting?: SortingState;
  pageSize?: number;
  hidePagination?: boolean;
}

/** Service jobs table shared by every job list in the app. */
export function JobsTable({
  rows,
  columns: keys,
  actions,
  resetKey,
  emptyState,
  totalCount,
  initialSorting = [{ id: "receivedAt", desc: true }],
  pageSize,
  hidePagination,
}: JobsTableProps) {
  const { pattern } = useDateFormat();
  // Call sites pass array literals, so key the memo on the joined column list.
  const columnsKey = keys.join(",");
  const columns = useMemo(
    () => buildJobColumns(columnsKey.split(",") as JobColumnKey[], { dateFormat: pattern, actions }),
    [columnsKey, pattern, actions],
  );

  return (
    <DataTable
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      initialSorting={initialSorting}
      resetKey={resetKey}
      emptyState={emptyState}
      totalCount={totalCount}
      itemLabel="jobs"
      pageSize={pageSize}
      hidePagination={hidePagination}
    />
  );
}

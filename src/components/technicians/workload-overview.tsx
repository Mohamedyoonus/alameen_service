"use client";

import Link from "next/link";

import { EntityAvatar } from "@/components/shared/entity-avatar";
import { SeriesLegend } from "@/components/shared/series-legend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PENDING_STATUSES, STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ServiceJob, Technician } from "@/types";
import { countByStatus } from "@/utils/metrics";

/** Active jobs per technician, stacked by status, scaled to the busiest technician. */
export function WorkloadOverview({ technicians, jobs }: { technicians: Technician[]; jobs: ServiceJob[] }) {
  const rows = technicians
    .filter((technician) => technician.status === "active")
    .map((technician) => {
      const counts = countByStatus(jobs.filter((job) => job.technicianId === technician.id));
      const active = counts.received + counts.in_progress + counts.ready;
      return { technician, counts, active };
    })
    .sort((a, b) => b.active - a.active || a.technician.name.localeCompare(b.technician.name));
  const max = Math.max(1, ...rows.map((row) => row.active));
  const unassigned = jobs.filter((job) => !job.technicianId && job.status !== "delivered").length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Technician workload overview</CardTitle>
        <CardDescription>
          Open jobs per active technician
          {unassigned ? ` · ${unassigned} job${unassigned === 1 ? "" : "s"} waiting for assignment` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SeriesLegend
          items={PENDING_STATUSES.map((status) => ({ label: STATUS_CONFIG[status].label, color: STATUS_CONFIG[status].color }))}
        />
        <ul className="space-y-3">
          {rows.map(({ technician, counts, active }) => (
            <li key={technician.id} className="grid grid-cols-[minmax(0,180px)_1fr_auto] items-center gap-3">
              <Link href={`/technicians/${technician.id}`} className="flex min-w-0 items-center gap-2 hover:underline">
                <EntityAvatar name={technician.name} className="size-7" />
                <span className="truncate text-sm">{technician.name}</span>
              </Link>
              <div className="h-2.5 rounded-full bg-muted">
                <div className="flex h-full gap-0.5 overflow-hidden rounded-full" style={{ width: `${(active / max) * 100}%` }}>
                  {PENDING_STATUSES.map((status) =>
                    counts[status] > 0 ? (
                      <Tooltip key={status}>
                        <TooltipTrigger asChild>
                          <span
                            className={cn("h-full", STATUS_CONFIG[status].dotClassName)}
                            style={{ width: `${(counts[status] / active) * 100}%` }}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          {technician.name} · {STATUS_CONFIG[status].label}: {counts[status]}
                        </TooltipContent>
                      </Tooltip>
                    ) : null,
                  )}
                </div>
              </div>
              <span className="w-16 text-right text-sm tabular">
                <span className="font-medium">{active}</span>
                <span className="text-muted-foreground"> open</span>
              </span>
            </li>
          ))}
        </ul>
        {rows.length === 0 ? <p className="text-sm text-muted-foreground">No active technicians.</p> : null}
      </CardContent>
    </Card>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ServiceJob } from "@/types";
import { percent } from "@/utils/format";
import { countByStatus } from "@/utils/metrics";

interface StatusOverviewProps {
  jobs: ServiceJob[];
  title?: string;
  description?: string;
  /** Link each status row to the filtered job list. */
  linkable?: boolean;
  className?: string;
}

/**
 * Part-to-whole of the four statuses as one segmented bar plus a labelled
 * list — easier to compare than a donut when counts are close.
 */
export function StatusOverview({
  jobs,
  title = "Service status overview",
  description = "All service jobs by current status",
  linkable = true,
  className,
}: StatusOverviewProps) {
  const counts = countByStatus(jobs);
  const total = jobs.length;
  const open = counts.received + counts.in_progress + counts.ready;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-semibold tracking-tight">{open}</p>
            <p className="text-xs text-muted-foreground">of {total} jobs still open</p>
          </div>
          <div className="mt-3 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Jobs by status">
            {STATUS_ORDER.map((status) =>
              counts[status] > 0 ? (
                <Tooltip key={status}>
                  <TooltipTrigger asChild>
                    <span
                      className={cn("h-full", STATUS_CONFIG[status].dotClassName)}
                      style={{ width: `${(counts[status] / Math.max(total, 1)) * 100}%` }}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    {STATUS_CONFIG[status].label}: {counts[status]} ({percent(counts[status], total)}%)
                  </TooltipContent>
                </Tooltip>
              ) : null,
            )}
          </div>
        </div>

        <ul className="space-y-1">
          {STATUS_ORDER.map((status) => {
            const config = STATUS_CONFIG[status];
            const content: ReactNode = (
              <>
                <span className={cn("flex size-7 items-center justify-center rounded-md", config.iconClassName)}>
                  <config.icon className="size-3.5" />
                </span>
                <span className="flex-1 text-sm">{config.label}</span>
                <span className="text-sm font-medium tabular">{counts[status]}</span>
                <span className="w-10 text-right text-xs text-muted-foreground tabular">
                  {percent(counts[status], total)}%
                </span>
              </>
            );
            return (
              <li key={status}>
                {linkable ? (
                  <Link
                    href={`/service?status=${status}`}
                    className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/60"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 py-2">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

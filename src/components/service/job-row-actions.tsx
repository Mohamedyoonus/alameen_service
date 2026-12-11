"use client";

import {
  Ellipsis,
  Eye,
  PackageCheck,
  Pencil,
  Play,
  Printer,
  RefreshCw,
  Truck,
  UserCog,
} from "lucide-react";
import Link from "next/link";

import { useJobActions } from "@/components/service/job-actions-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ServiceJob } from "@/types";

export type JobActionsVariant = "full" | "pending" | "completed";

const QUICK_ACTION = {
  received: { label: "Start", icon: Play },
  in_progress: { label: "Mark ready", icon: PackageCheck },
  ready: { label: "Deliver", icon: Truck },
} as const;

function MoreMenu({ job }: { job: ServiceJob }) {
  const actions = useJobActions();
  const closed = job.status === "delivered";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${job.jobNumber}`}>
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="text-xs text-muted-foreground">{job.jobNumber}</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={`/service/${job.id}`}>
              <Eye /> View details
            </Link>
          </DropdownMenuItem>
          {closed ? (
            <DropdownMenuItem disabled>
              <Pencil /> Edit job
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link href={`/service/${job.id}/edit`}>
                <Pencil /> Edit job
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => actions.printJobCard(job.id)}>
            <Printer /> Print job card
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled={closed} onSelect={() => actions.updateStatus(job)}>
            <RefreshCw /> Update status
          </DropdownMenuItem>
          <DropdownMenuItem disabled={closed} onSelect={() => actions.assignTechnician(job)}>
            <UserCog /> {job.technicianId ? "Reassign technician" : "Assign technician"}
          </DropdownMenuItem>
          {job.status === "ready" ? (
            <DropdownMenuItem onSelect={() => actions.markDelivered(job)}>
              <Truck /> Mark as delivered
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function JobRowActions({ job, variant }: { job: ServiceJob; variant: JobActionsVariant }) {
  const actions = useJobActions();

  if (variant === "full") {
    return (
      <div className="flex justify-end">
        <MoreMenu job={job} />
      </div>
    );
  }

  if (variant === "completed") {
    return (
      <div className="flex items-center justify-end gap-1">
        {job.status === "ready" ? (
          <Button size="sm" variant="outline" onClick={() => actions.markDelivered(job)}>
            <Truck /> Deliver
          </Button>
        ) : null}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Print job card" onClick={() => actions.printJobCard(job.id)}>
              <Printer />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Print job card</TooltipContent>
        </Tooltip>
        <MoreMenu job={job} />
      </div>
    );
  }

  // Pending: one-click move to the next status.
  const quick = job.status === "delivered" ? null : QUICK_ACTION[job.status];
  return (
    <div className="flex items-center justify-end gap-1">
      {quick ? (
        <Button size="sm" variant="outline" onClick={() => actions.advance(job)} className="min-w-26">
          <quick.icon /> {quick.label}
        </Button>
      ) : null}
      <MoreMenu job={job} />
    </div>
  );
}

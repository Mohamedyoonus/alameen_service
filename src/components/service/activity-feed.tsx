import { FilePlus, Pencil, StickyNote, UserCog, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { JobEvent } from "@/types";
import { formatDateTime, formatRelative } from "@/utils/date";

function eventVisual(event: JobEvent): { icon: LucideIcon; className: string } {
  switch (event.type) {
    case "status_changed":
      return event.status
        ? { icon: STATUS_CONFIG[event.status].icon, className: STATUS_CONFIG[event.status].iconClassName }
        : { icon: Pencil, className: "bg-muted text-muted-foreground" };
    case "created":
      return { icon: FilePlus, className: "bg-primary/10 text-primary" };
    case "technician_assigned":
      return { icon: UserCog, className: "bg-muted text-foreground" };
    case "note_added":
      return { icon: StickyNote, className: "bg-muted text-foreground" };
    default:
      return { icon: Pencil, className: "bg-muted text-muted-foreground" };
  }
}

export interface FeedEvent extends JobEvent {
  jobId?: string;
  jobNumber?: string;
}

interface ActivityFeedProps {
  events: FeedEvent[];
  /** Show which job each event belongs to (dashboard feed). */
  showJob?: boolean;
  dateFormat?: string;
  emptyMessage?: ReactNode;
}

/** Vertical timeline of job events. */
export function ActivityFeed({ events, showJob = false, dateFormat, emptyMessage = "No activity yet." }: ActivityFeedProps) {
  if (events.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>;
  }
  return (
    <ol className="relative">
      {events.map((event, index) => {
        const visual = eventVisual(event);
        const isNote = event.type === "note_added";
        return (
          <li key={event.id} className="relative flex gap-3 pb-5 last:pb-0">
            {index < events.length - 1 ? (
              <span aria-hidden className="absolute top-8 bottom-0 left-[15px] w-px bg-border" />
            ) : null}
            <span className={cn("relative flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card", visual.className)}>
              <visual.icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              {showJob && event.jobId ? (
                <Link href={`/service/${event.jobId}`} className="text-xs font-medium text-primary hover:underline">
                  {event.jobNumber}
                </Link>
              ) : null}
              <p className={cn("text-sm", isNote ? "text-foreground" : "font-medium")}>
                {isNote ? <span className="font-medium">Note: </span> : null}
                {event.message}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {event.by} ·{" "}
                <time dateTime={event.at} title={formatDateTime(event.at, dateFormat)}>
                  {showJob ? formatRelative(event.at) : formatDateTime(event.at, dateFormat)}
                </time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

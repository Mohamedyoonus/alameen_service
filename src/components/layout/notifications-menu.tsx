"use client";

import { Bell, BellOff, CheckCheck, Clock, Inbox, PackageCheck, Wrench, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useJobRows } from "@/hooks/use-db";
import { OVERDUE_DAYS, PICKUP_REMINDER_DAYS, UNSTARTED_ALERT_DAYS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { JobRow } from "@/types";
import { daysBetween, formatRelative } from "@/utils/date";
import { getStatusTimestamp } from "@/utils/metrics";

const READ_KEY = "scm:notifications:read";

interface AppNotification {
  id: string;
  jobId: string;
  title: string;
  description: string;
  at: string;
  icon: LucideIcon;
  iconClassName: string;
}

function buildNotifications(rows: JobRow[], now: Date): AppNotification[] {
  const list: AppNotification[] = [];
  const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;

  for (const job of rows) {
    if (new Date(job.createdAt).getTime() >= dayAgo) {
      list.push({
        id: `new:${job.id}`,
        jobId: job.id,
        title: `New job ${job.jobNumber}`,
        description: `${job.customerName} · ${job.deviceLabel}`,
        at: job.createdAt,
        icon: Inbox,
        iconClassName: "bg-status-received/10 text-status-received-fg",
      });
    }

    if (job.status === "ready") {
      const readyAt = getStatusTimestamp(job, "ready") ?? job.updatedAt;
      const waiting = daysBetween(readyAt, now);
      if (waiting >= PICKUP_REMINDER_DAYS) {
        list.push({
          id: `pickup:${job.id}:${readyAt}`,
          jobId: job.id,
          title: `${job.jobNumber} awaiting pickup`,
          description: `${job.customerName} · ready for ${waiting} days — remind the customer`,
          at: readyAt,
          icon: PackageCheck,
          iconClassName: "bg-status-ready/10 text-status-ready-fg",
        });
      } else if (new Date(readyAt).getTime() >= dayAgo) {
        list.push({
          id: `ready:${job.id}:${readyAt}`,
          jobId: job.id,
          title: `${job.jobNumber} ready for delivery`,
          description: `Inform ${job.customerName} that the device is ready`,
          at: readyAt,
          icon: PackageCheck,
          iconClassName: "bg-status-ready/10 text-status-ready-fg",
        });
      }
    }

    if (job.status === "received") {
      const waiting = daysBetween(job.receivedAt, now);
      if (waiting >= UNSTARTED_ALERT_DAYS) {
        list.push({
          id: `unstarted:${job.id}`,
          jobId: job.id,
          title: `${job.jobNumber} not started`,
          description: job.technicianName
            ? `Assigned to ${job.technicianName} · waiting ${waiting} day${waiting === 1 ? "" : "s"}`
            : `No technician assigned · waiting ${waiting} day${waiting === 1 ? "" : "s"}`,
          at: job.receivedAt,
          icon: Clock,
          iconClassName: "bg-warning/10 text-warning",
        });
      }
    }

    if (job.status === "in_progress") {
      const age = daysBetween(job.receivedAt, now);
      if (age >= OVERDUE_DAYS) {
        list.push({
          id: `overdue:${job.id}`,
          jobId: job.id,
          title: `${job.jobNumber} is overdue`,
          description: `In service for ${age} days${job.technicianName ? ` with ${job.technicianName}` : ""}`,
          at: getStatusTimestamp(job, "in_progress") ?? job.receivedAt,
          icon: Wrench,
          iconClassName: "bg-status-progress/10 text-status-progress-fg",
        });
      }
    }
  }

  return list.sort((a, b) => b.at.localeCompare(a.at));
}

function loadReadIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function NotificationsMenu() {
  const router = useRouter();
  const rows = useJobRows();
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(loadReadIds);

  const notifications = useMemo(() => buildNotifications(rows, new Date()), [rows]);
  const unread = notifications.filter((item) => !readIds.has(item.id));

  function persist(next: Set<string>) {
    // Only keep ids that still exist so storage does not grow forever.
    const current = new Set(notifications.map((item) => item.id));
    const pruned = new Set([...next].filter((id) => current.has(id)));
    setReadIds(pruned);
    try {
      window.localStorage.setItem(READ_KEY, JSON.stringify([...pruned]));
    } catch {
      // ignore
    }
  }

  function openNotification(item: AppNotification) {
    persist(new Set([...readIds, item.id]));
    setOpen(false);
    router.push(`/service/${item.jobId}`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}
        >
          <Bell />
          {unread.length > 0 ? (
            <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white tabular">
              {unread.length > 9 ? "9+" : unread.length}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unread.length ? `${unread.length} unread` : "You're all caught up"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={unread.length === 0}
            onClick={() => persist(new Set(notifications.map((item) => item.id)))}
          >
            <CheckCheck /> Mark all read
          </Button>
        </div>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground">
            <BellOff className="size-5" />
            No notifications right now.
          </div>
        ) : (
          <ScrollArea className="max-h-96">
            <ul className="divide-y">
              {notifications.map((item) => {
                const isUnread = !readIds.has(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openNotification(item)}
                      className={cn(
                        "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                        isUnread && "bg-primary/[0.03]",
                      )}
                    >
                      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", item.iconClassName)}>
                        <item.icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-sm", isUnread ? "font-semibold" : "font-medium")}>
                          {item.title}
                        </span>
                        <span className="line-clamp-2 text-xs text-muted-foreground">{item.description}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground">{formatRelative(item.at)}</span>
                      </span>
                      {isUnread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        )}
      </PopoverContent>
    </Popover>
  );
}

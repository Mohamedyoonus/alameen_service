"use client";

import { ClipboardList } from "lucide-react";

import { StatCard } from "@/components/shared/stat-card";
import { OVERDUE_DAYS, PICKUP_REMINDER_DAYS, STATUS_CONFIG } from "@/lib/constants";
import type { JobRow } from "@/types";
import { daysBetween, isWithinRange } from "@/utils/date";
import { countByStatus, getDeliveredAt, getStatusTimestamp, lastNDays } from "@/utils/metrics";
import { startOfMonth } from "date-fns";

export function DashboardStats({ rows }: { rows: JobRow[] }) {
  const now = new Date();
  const counts = countByStatus(rows);
  const week = lastNDays(7, now);

  const receivedThisWeek = rows.filter((job) => isWithinRange(job.receivedAt, week.from, week.to)).length;
  const unassigned = rows.filter((job) => job.status === "received" && !job.technicianId).length;
  const overdue = rows.filter(
    (job) => job.status === "in_progress" && daysBetween(job.receivedAt, now) >= OVERDUE_DAYS,
  ).length;
  const waitingPickup = rows.filter((job) => {
    if (job.status !== "ready") return false;
    const readyAt = getStatusTimestamp(job, "ready");
    return readyAt ? daysBetween(readyAt, now) >= PICKUP_REMINDER_DAYS : false;
  }).length;
  const deliveredThisMonth = rows.filter((job) => {
    const deliveredAt = getDeliveredAt(job);
    return deliveredAt ? isWithinRange(deliveredAt, startOfMonth(now), now) : false;
  }).length;

  const cards = [
    {
      label: "Total Service Jobs",
      value: rows.length,
      icon: ClipboardList,
      iconClassName: undefined,
      hint: `${receivedThisWeek} received in the last 7 days`,
      href: "/service",
    },
    {
      label: "Received",
      value: counts.received,
      icon: STATUS_CONFIG.received.icon,
      iconClassName: STATUS_CONFIG.received.iconClassName,
      hint: unassigned ? `${unassigned} awaiting a technician` : "All have a technician assigned",
      href: "/service?status=received",
    },
    {
      label: "In Progress",
      value: counts.in_progress,
      icon: STATUS_CONFIG.in_progress.icon,
      iconClassName: STATUS_CONFIG.in_progress.iconClassName,
      hint: overdue ? `${overdue} open longer than ${OVERDUE_DAYS} days` : "No overdue repairs",
      href: "/service?status=in_progress",
    },
    {
      label: "Ready for Delivery",
      value: counts.ready,
      icon: STATUS_CONFIG.ready.icon,
      iconClassName: STATUS_CONFIG.ready.iconClassName,
      hint: waitingPickup ? `${waitingPickup} waiting over ${PICKUP_REMINDER_DAYS} days` : "No delayed pickups",
      href: "/completed-services?tab=ready",
    },
    {
      label: "Delivered",
      value: counts.delivered,
      icon: STATUS_CONFIG.delivered.icon,
      iconClassName: STATUS_CONFIG.delivered.iconClassName,
      hint: `${deliveredThisMonth} delivered this month`,
      href: "/completed-services?tab=delivered",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card, index) => (
        <StatCard key={card.label} {...card} className={index === 0 ? "col-span-2 md:col-span-1" : undefined} />
      ))}
    </div>
  );
}

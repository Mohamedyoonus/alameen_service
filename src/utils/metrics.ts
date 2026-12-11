import {
  addDays,
  eachDayOfInterval,
  format,
  startOfDay,
  startOfMonth,
  subMonths,
  endOfMonth,
} from "date-fns";

import { STATUS_ORDER } from "@/lib/constants";
import type { ServiceJob, ServiceStatus, Technician } from "@/types";
import { durationInDays, isWithinRange, toDate } from "@/utils/date";

export type StatusCounts = Record<ServiceStatus, number>;

export function emptyStatusCounts(): StatusCounts {
  return { received: 0, in_progress: 0, ready: 0, delivered: 0 };
}

export function countByStatus(jobs: ServiceJob[]): StatusCounts {
  const counts = emptyStatusCounts();
  for (const job of jobs) counts[job.status] += 1;
  return counts;
}

/** Most recent time the job entered `status`, if it ever did. */
export function getStatusTimestamp(job: ServiceJob, status: ServiceStatus): string | null {
  for (let i = job.statusHistory.length - 1; i >= 0; i -= 1) {
    if (job.statusHistory[i].status === status) return job.statusHistory[i].changedAt;
  }
  return null;
}

export function getDeliveredAt(job: ServiceJob): string | null {
  return job.status === "delivered" ? getStatusTimestamp(job, "delivered") : null;
}

/** When the repair was finished (ready for delivery), if it has been. */
export function getCompletedAt(job: ServiceJob): string | null {
  if (job.status !== "ready" && job.status !== "delivered") return null;
  return getStatusTimestamp(job, "ready") ?? getStatusTimestamp(job, "delivered");
}

/** Days from receipt to delivery, or null if not delivered yet. */
export function getTurnaroundDays(job: ServiceJob): number | null {
  const deliveredAt = getDeliveredAt(job);
  return deliveredAt ? durationInDays(job.receivedAt, deliveredAt) : null;
}

/** Days from receipt to repair completion, or null while still open. */
export function getRepairDays(job: ServiceJob): number | null {
  const completedAt = getCompletedAt(job);
  return completedAt ? durationInDays(job.receivedAt, completedAt) : null;
}

export function averageOf(values: (number | null)[]): number | null {
  const valid = values.filter((value): value is number => value !== null);
  if (valid.length === 0) return null;
  return Math.round((valid.reduce((sum, value) => sum + value, 0) / valid.length) * 10) / 10;
}

export interface TrendPoint {
  key: string;
  label: string;
  received: number;
  delivered: number;
}

export function buildDailySeries(
  jobs: ServiceJob[],
  start: Date,
  end: Date,
  labelFormat = "EEE",
): TrendPoint[] {
  const days = eachDayOfInterval({ start: startOfDay(start), end: startOfDay(end) });
  const points = new Map<string, TrendPoint>(
    days.map((day) => {
      const key = format(day, "yyyy-MM-dd");
      return [key, { key, label: format(day, labelFormat), received: 0, delivered: 0 }];
    }),
  );
  for (const job of jobs) {
    const receivedKey = format(toDate(job.receivedAt), "yyyy-MM-dd");
    const receivedPoint = points.get(receivedKey);
    if (receivedPoint) receivedPoint.received += 1;
    const deliveredAt = getDeliveredAt(job);
    if (deliveredAt) {
      const deliveredPoint = points.get(format(toDate(deliveredAt), "yyyy-MM-dd"));
      if (deliveredPoint) deliveredPoint.delivered += 1;
    }
  }
  return [...points.values()];
}

export function buildMonthlySeries(jobs: ServiceJob[], months: number, now = new Date()): TrendPoint[] {
  const points: TrendPoint[] = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const monthStart = startOfMonth(subMonths(now, i));
    points.push({
      key: format(monthStart, "yyyy-MM"),
      label: format(monthStart, "MMM"),
      received: 0,
      delivered: 0,
    });
  }
  const index = new Map(points.map((point) => [point.key, point]));
  for (const job of jobs) {
    const received = index.get(format(toDate(job.receivedAt), "yyyy-MM"));
    if (received) received.received += 1;
    const deliveredAt = getDeliveredAt(job);
    if (deliveredAt) {
      const delivered = index.get(format(toDate(deliveredAt), "yyyy-MM"));
      if (delivered) delivered.delivered += 1;
    }
  }
  return points;
}

export interface MonthSummary {
  received: number;
  delivered: number;
  completed: number;
  averageTurnaround: number | null;
}

export function summarizeMonth(jobs: ServiceJob[], month: Date): MonthSummary {
  const from = startOfMonth(month);
  const to = endOfMonth(month);
  const receivedJobs = jobs.filter((job) => isWithinRange(job.receivedAt, from, to));
  const deliveredJobs = jobs.filter((job) => {
    const deliveredAt = getDeliveredAt(job);
    return deliveredAt ? isWithinRange(deliveredAt, from, to) : false;
  });
  const completed = jobs.filter((job) => {
    const completedAt = getCompletedAt(job);
    return completedAt ? isWithinRange(completedAt, from, to) : false;
  }).length;
  return {
    received: receivedJobs.length,
    delivered: deliveredJobs.length,
    completed,
    averageTurnaround: averageOf(deliveredJobs.map(getTurnaroundDays)),
  };
}

export interface TechnicianPerformance {
  technician: Technician;
  assigned: number;
  counts: StatusCounts;
  completed: number;
  completionRate: number;
  averageRepairDays: number | null;
}

/** Performance for jobs received within the range (or all jobs if no range). */
export function buildTechnicianPerformance(
  jobs: ServiceJob[],
  technicians: Technician[],
  from: Date | null = null,
  to: Date | null = null,
): TechnicianPerformance[] {
  return technicians
    .map((technician) => {
      const assignedJobs = jobs.filter(
        (job) => job.technicianId === technician.id && isWithinRange(job.receivedAt, from, to),
      );
      const counts = countByStatus(assignedJobs);
      const completed = counts.ready + counts.delivered;
      return {
        technician,
        assigned: assignedJobs.length,
        counts,
        completed,
        completionRate: assignedJobs.length ? Math.round((completed / assignedJobs.length) * 100) : 0,
        averageRepairDays: averageOf(assignedJobs.map(getRepairDays)),
      };
    })
    .sort((a, b) => b.assigned - a.assigned || a.technician.name.localeCompare(b.technician.name));
}

export function activeJobCount(jobs: ServiceJob[], technicianId: string): number {
  return jobs.filter((job) => job.technicianId === technicianId && job.status !== "delivered").length;
}

export function nextStatus(status: ServiceStatus): ServiceStatus | null {
  const index = STATUS_ORDER.indexOf(status);
  return index >= 0 && index < STATUS_ORDER.length - 1 ? STATUS_ORDER[index + 1] : null;
}

export function lastNDays(n: number, now = new Date()): { from: Date; to: Date } {
  return { from: startOfDay(addDays(now, -(n - 1))), to: now };
}

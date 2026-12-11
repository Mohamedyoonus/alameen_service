import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

import type { ServiceJob } from "@/types";
import { fromDateInputValue, isWithinRange, toDate } from "@/utils/date";
import { getDeliveredAt, type TrendPoint } from "@/utils/metrics";

export type PeriodType = "daily" | "weekly" | "monthly" | "custom";

export interface ReportPeriod {
  type: PeriodType;
  /** `yyyy-MM-dd` anchor for daily / weekly reports. */
  day: string;
  /** `yyyy-MM` anchor for monthly reports. */
  month: string;
  from: string;
  to: string;
}

export interface ResolvedPeriod {
  from: Date;
  to: Date;
  label: string;
  /** File-name friendly identifier, e.g. `2026-12-week-50`. */
  slug: string;
}

const WEEK = { weekStartsOn: 1 } as const;

export function resolvePeriod(period: ReportPeriod): ResolvedPeriod {
  const day = fromDateInputValue(period.day) ?? new Date();
  switch (period.type) {
    case "daily":
      return { from: startOfDay(day), to: endOfDay(day), label: format(day, "EEEE, d MMMM yyyy"), slug: format(day, "yyyy-MM-dd") };
    case "weekly": {
      const from = startOfWeek(day, WEEK);
      const to = endOfWeek(day, WEEK);
      return {
        from,
        to,
        label: `${format(from, "d MMM")} – ${format(to, "d MMM yyyy")}`,
        slug: `${format(from, "yyyy-MM-dd")}-week`,
      };
    }
    case "monthly": {
      const [y, m] = period.month.split("-").map(Number);
      const anchor = y && m ? new Date(y, m - 1, 1) : new Date();
      return { from: startOfMonth(anchor), to: endOfMonth(anchor), label: format(anchor, "MMMM yyyy"), slug: format(anchor, "yyyy-MM") };
    }
    default: {
      const from = fromDateInputValue(period.from) ?? addDays(new Date(), -29);
      const to = fromDateInputValue(period.to) ?? new Date();
      const [start, end] = from <= to ? [from, to] : [to, from];
      return {
        from: startOfDay(start),
        to: endOfDay(end),
        label: `${format(start, "d MMM yyyy")} – ${format(end, "d MMM yyyy")}`,
        slug: `${format(start, "yyyy-MM-dd")}_to_${format(end, "yyyy-MM-dd")}`,
      };
    }
  }
}

/** Move a daily / weekly / monthly period backwards or forwards. */
export function shiftPeriod(period: ReportPeriod, direction: 1 | -1): ReportPeriod {
  const day = fromDateInputValue(period.day) ?? new Date();
  if (period.type === "daily") return { ...period, day: format(addDays(day, direction), "yyyy-MM-dd") };
  if (period.type === "weekly") return { ...period, day: format(addWeeks(day, direction), "yyyy-MM-dd") };
  if (period.type === "monthly") {
    const [y, m] = period.month.split("-").map(Number);
    return { ...period, month: format(addMonths(new Date(y, m - 1, 1), direction), "yyyy-MM") };
  }
  return period;
}

/** Trend buckets sized to the period: hours for a day, days up to ~2 months, months beyond. */
export function buildPeriodTrend(jobs: ServiceJob[], type: PeriodType, from: Date, to: Date): TrendPoint[] {
  let buckets: { key: string; label: string; start: Date; end: Date }[];

  if (type === "daily") {
    buckets = Array.from({ length: 13 }, (_, index) => {
      const hour = 8 + index;
      const start = new Date(from);
      start.setHours(index === 0 ? 0 : hour, 0, 0, 0);
      const end = new Date(from);
      end.setHours(index === 12 ? 23 : hour, 59, 59, 999);
      return { key: String(hour), label: format(new Date(2000, 0, 1, hour), "ha").toLowerCase(), start, end };
    });
  } else if (differenceInCalendarDays(to, from) <= 62) {
    const labelFormat = type === "weekly" ? "EEE d" : type === "monthly" ? "d" : "d MMM";
    buckets = eachDayOfInterval({ start: from, end: to }).map((day) => ({
      key: format(day, "yyyy-MM-dd"),
      label: format(day, labelFormat),
      start: startOfDay(day),
      end: endOfDay(day),
    }));
  } else {
    buckets = eachMonthOfInterval({ start: from, end: to }).map((month) => ({
      key: format(month, "yyyy-MM"),
      label: format(month, "MMM yy"),
      start: startOfMonth(month),
      end: endOfMonth(month),
    }));
  }

  // Exact (time-of-day) comparison: buckets can be hours, and must stay inside the period.
  const inBucket = (value: string, bucket: { start: Date; end: Date }) => {
    const time = toDate(value).getTime();
    return (
      time >= Math.max(bucket.start.getTime(), from.getTime()) && time <= Math.min(bucket.end.getTime(), to.getTime())
    );
  };

  return buckets.map((bucket) => {
    let received = 0;
    let delivered = 0;
    for (const job of jobs) {
      if (inBucket(job.receivedAt, bucket)) received += 1;
      const deliveredAt = getDeliveredAt(job);
      if (deliveredAt && inBucket(deliveredAt, bucket)) delivered += 1;
    }
    return { key: bucket.key, label: bucket.label, received, delivered };
  });
}

/** Jobs received within the period. */
export function jobsReceivedIn<T extends ServiceJob>(jobs: T[], from: Date, to: Date): T[] {
  return jobs.filter((job) => isWithinRange(job.receivedAt, from, to));
}

/** Jobs delivered within the period. */
export function jobsDeliveredIn<T extends ServiceJob>(jobs: T[], from: Date, to: Date): T[] {
  return jobs.filter((job) => {
    const deliveredAt = getDeliveredAt(job);
    return deliveredAt ? isWithinRange(deliveredAt, from, to) : false;
  });
}

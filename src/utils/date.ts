import {
  differenceInCalendarDays,
  differenceInHours,
  endOfDay,
  format,
  formatDistanceToNowStrict,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";

import type { DateFormatPreference } from "@/types";

export function toDate(value: string | Date): Date {
  return typeof value === "string" ? parseISO(value) : value;
}

export function formatDate(value: string | Date, pattern: DateFormatPreference | string = "dd MMM yyyy"): string {
  const date = toDate(value);
  return isValid(date) ? format(date, pattern) : "—";
}

export function formatDateTime(value: string | Date, pattern: DateFormatPreference | string = "dd MMM yyyy"): string {
  const date = toDate(value);
  return isValid(date) ? `${format(date, pattern)}, ${format(date, "hh:mm a")}` : "—";
}

export function formatTime(value: string | Date): string {
  const date = toDate(value);
  return isValid(date) ? format(date, "hh:mm a") : "—";
}

export function formatRelative(value: string | Date): string {
  const date = toDate(value);
  if (!isValid(date)) return "—";
  const diffSeconds = Math.abs(Date.now() - date.getTime()) / 1000;
  if (diffSeconds < 60) return "just now";
  return `${formatDistanceToNowStrict(date)} ago`;
}

/** `yyyy-MM-dd` for native date inputs. */
export function toDateInputValue(value: string | Date): string {
  const date = toDate(value);
  return isValid(date) ? format(date, "yyyy-MM-dd") : "";
}

/** Parse a `yyyy-MM-dd` input value as a local date. */
export function fromDateInputValue(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  return isValid(date) ? date : null;
}

/** Whole days between two dates (calendar days, never negative). */
export function daysBetween(from: string | Date, to: string | Date = new Date()): number {
  return Math.max(0, differenceInCalendarDays(toDate(to), toDate(from)));
}

/** Duration in days with one decimal, based on hours elapsed. */
export function durationInDays(from: string | Date, to: string | Date): number {
  const hours = Math.max(0, differenceInHours(toDate(to), toDate(from)));
  return Math.round((hours / 24) * 10) / 10;
}

export function isWithinRange(value: string | Date, from: Date | null, to: Date | null): boolean {
  const date = toDate(value);
  if (from && date < startOfDay(from)) return false;
  if (to && date > endOfDay(to)) return false;
  return true;
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

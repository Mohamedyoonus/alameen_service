import {
  CircleCheckBig,
  Inbox,
  Laptop,
  Monitor,
  PackageCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { DateFormatPreference, DeviceType, ServiceStatus } from "@/types";

export const APP_NAME = "Al Ameen Computers";

export interface StatusConfig {
  value: ServiceStatus;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  /** CSS color token for dots, bars and chart marks. */
  color: string;
  /** Tailwind classes for the tinted badge. */
  badgeClassName: string;
  dotClassName: string;
  iconClassName: string;
}

export const STATUS_ORDER: ServiceStatus[] = [
  "received",
  "in_progress",
  "ready",
  "delivered",
];

export const STATUS_CONFIG: Record<ServiceStatus, StatusConfig> = {
  received: {
    value: "received",
    label: "Received",
    shortLabel: "Received",
    description: "Device checked in and waiting for diagnosis",
    icon: Inbox,
    color: "var(--status-received)",
    badgeClassName:
      "bg-status-received/10 text-status-received-fg ring-status-received/25",
    dotClassName: "bg-status-received",
    iconClassName: "bg-status-received/10 text-status-received-fg",
  },
  in_progress: {
    value: "in_progress",
    label: "In Progress",
    shortLabel: "In Progress",
    description: "Technician is diagnosing or repairing the device",
    icon: Wrench,
    color: "var(--status-progress)",
    badgeClassName:
      "bg-status-progress/10 text-status-progress-fg ring-status-progress/25",
    dotClassName: "bg-status-progress",
    iconClassName: "bg-status-progress/10 text-status-progress-fg",
  },
  ready: {
    value: "ready",
    label: "Ready for Delivery",
    shortLabel: "Ready",
    description: "Repair complete, waiting for customer pickup",
    icon: PackageCheck,
    color: "var(--status-ready)",
    badgeClassName:
      "bg-status-ready/10 text-status-ready-fg ring-status-ready/25",
    dotClassName: "bg-status-ready",
    iconClassName: "bg-status-ready/10 text-status-ready-fg",
  },
  delivered: {
    value: "delivered",
    label: "Delivered",
    shortLabel: "Delivered",
    description: "Device handed over to the customer",
    icon: CircleCheckBig,
    color: "var(--status-delivered)",
    badgeClassName:
      "bg-status-delivered/10 text-status-delivered-fg ring-status-delivered/25",
    dotClassName: "bg-status-delivered",
    iconClassName: "bg-status-delivered/10 text-status-delivered-fg",
  },
};

/** Statuses a job can be created with. */
export const INITIAL_STATUSES: ServiceStatus[] = ["received", "in_progress"];

/** Statuses counted as "not yet delivered". */
export const PENDING_STATUSES: ServiceStatus[] = ["received", "in_progress", "ready"];

export const DEVICE_TYPE_CONFIG: Record<
  DeviceType,
  { label: string; icon: LucideIcon; description: string }
> = {
  laptop: {
    label: "Laptop",
    icon: Laptop,
    description: "Notebook, ultrabook or 2-in-1",
  },
  desktop: {
    label: "Desktop PC",
    icon: Monitor,
    description: "Tower, all-in-one or assembled PC",
  },
};

export const LAPTOP_BRANDS = [
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Acer",
  "Apple",
  "MSI",
  "Samsung",
  "Microsoft",
  "Toshiba",
  "LG",
  "Huawei",
];

export const DESKTOP_BRANDS = [
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Acer",
  "Apple",
  "MSI",
  "Gigabyte",
  "Assembled / Custom Build",
];

export const OTHER_BRAND = "Other";

export function getBrandOptions(type: DeviceType): string[] {
  const list = type === "laptop" ? LAPTOP_BRANDS : DESKTOP_BRANDS;
  return [...list, OTHER_BRAND];
}

export const ACCESSORY_OPTIONS = [
  "Charger / Adapter",
  "Power Cable",
  "Battery",
  "Laptop Bag",
  "Mouse",
  "Keyboard",
  "Monitor",
  "HDMI / VGA Cable",
  "External HDD / SSD",
  "Pen Drive",
  "Wi-Fi Adapter",
  "Original Box",
];

export const DEVICE_CONDITIONS = [
  "Powers on normally",
  "Powers on – no display",
  "Not powering on",
  "Restarts / shuts down randomly",
  "Boots with errors",
  "Liquid exposure reported",
  "Dead – no response",
];

export const TECHNICIAN_SPECIALIZATIONS = [
  "Laptop chip-level repair",
  "Desktop hardware & assembly",
  "Display & panel replacement",
  "Motherboard & BGA rework",
  "Software, OS & data recovery",
  "Networking & peripherals",
  "General diagnostics",
];

export const DATE_FORMAT_OPTIONS: { value: DateFormatPreference; label: string }[] = [
  { value: "dd MMM yyyy", label: "11 Dec 2026" },
  { value: "dd/MM/yyyy", label: "11/12/2026" },
  { value: "MM/dd/yyyy", label: "12/11/2026" },
  { value: "yyyy-MM-dd", label: "2026-12-11" },
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50];

/** Ready jobs waiting longer than this many days raise a notification. */
export const PICKUP_REMINDER_DAYS = 3;
/** Received jobs not started within this many days raise a notification. */
export const UNSTARTED_ALERT_DAYS = 1;
/** In-progress jobs older than this many days are flagged as overdue. */
export const OVERDUE_DAYS = 7;

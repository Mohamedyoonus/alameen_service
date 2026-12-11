/**
 * Domain types for the Service Center frontend.
 *
 * These mirror the shape a future NestJS API is expected to return, so the
 * mock services in `src/services` can later be swapped for HTTP calls
 * without touching the UI layer.
 */

export const SERVICE_STATUSES = [
  "received",
  "in_progress",
  "ready",
  "delivered",
] as const;

export type ServiceStatus = (typeof SERVICE_STATUSES)[number];

export type DeviceType = "laptop" | "desktop";

export type TechnicianStatus = "active" | "inactive";

export type ThemePreference = "light" | "dark" | "system";

export type DateFormatPreference = "dd MMM yyyy" | "dd/MM/yyyy" | "MM/dd/yyyy" | "yyyy-MM-dd";

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface Technician {
  id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  specialization: string;
  status: TechnicianStatus;
  joinedAt: string;
  updatedAt: string;
}

export interface DeviceInfo {
  type: DeviceType;
  brand: string;
  model: string;
  serialNumber: string;
  accessories: string[];
  otherAccessories: string;
}

export interface StatusChange {
  status: ServiceStatus;
  changedAt: string;
  changedBy: string;
  note?: string;
}

export interface ServiceNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export type JobEventType =
  | "created"
  | "status_changed"
  | "technician_assigned"
  | "note_added"
  | "updated";

export interface JobEvent {
  id: string;
  type: JobEventType;
  at: string;
  by: string;
  message: string;
  status?: ServiceStatus;
}

export interface ServiceJob {
  id: string;
  jobNumber: string;
  customerId: string;
  device: DeviceInfo;
  complaint: string;
  deviceCondition: string;
  physicalDamage: string;
  additionalNotes: string;
  technicianId: string | null;
  receivedAt: string;
  status: ServiceStatus;
  statusHistory: StatusChange[];
  notes: ServiceNote[];
  events: JobEvent[];
  createdAt: string;
  updatedAt: string;
}

/** A service job joined with the customer and technician it references. */
export interface JobRow extends ServiceJob {
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  technicianName: string | null;
  deviceLabel: string;
}

export interface BusinessSettings {
  name: string;
  tagline: string;
  logo: string | null;
  phone: string;
  email: string;
  address: string;
  website: string;
}

export interface JobCardSettings {
  prefix: string;
  includeYear: boolean;
  terms: string;
  footerNote: string;
  showTechnician: boolean;
}

export interface UiPreferences {
  dateFormat: DateFormatPreference;
  pageSize: number;
  compactTables: boolean;
}

export interface AppSettings {
  business: BusinessSettings;
  jobCard: JobCardSettings;
  preferences: UiPreferences;
}

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

/** Mock-only account record. Real credentials will live in the backend. */
export interface UserAccount extends UserProfile {
  password: string;
}

export interface Session {
  userId: string;
  username: string;
  name: string;
  email: string;
  role: string;
  signedInAt: string;
  remember: boolean;
}

export interface Database {
  version: number;
  customers: Customer[];
  technicians: Technician[];
  jobs: ServiceJob[];
  users: UserAccount[];
  settings: AppSettings;
  counters: {
    customer: number;
    technician: number;
    job: number;
  };
}

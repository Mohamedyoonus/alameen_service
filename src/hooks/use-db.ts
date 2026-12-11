"use client";

import { useMemo, useSyncExternalStore } from "react";

import { EMPTY_DB, getDb, subscribeDb } from "@/lib/db";
import { DEVICE_TYPE_CONFIG } from "@/lib/constants";
import type { Customer, Database, JobRow, ServiceJob, Technician } from "@/types";
import { formatJobNumber } from "@/utils/ids";

/**
 * Subscribe to a slice of the mock database. The selector must return a
 * value that is referentially stable for unchanged data (e.g. a slice or a
 * record found by id) — derive new arrays with `useMemo` instead.
 */
export function useDb<T>(selector: (db: Database) => T): T {
  return useSyncExternalStore(
    subscribeDb,
    () => selector(getDb()),
    () => selector(EMPTY_DB),
  );
}

export const useCustomers = () => useDb((db) => db.customers);
export const useTechnicians = () => useDb((db) => db.technicians);
export const useJobs = () => useDb((db) => db.jobs);
export const useSettings = () => useDb((db) => db.settings);
export const useUsers = () => useDb((db) => db.users);

export function useCustomer(id: string | undefined) {
  return useDb((db) => (id ? db.customers.find((customer) => customer.id === id) : undefined));
}

export function useTechnician(id: string | undefined) {
  return useDb((db) => (id ? db.technicians.find((technician) => technician.id === id) : undefined));
}

export function useJob(id: string | undefined) {
  return useDb((db) => (id ? db.jobs.find((job) => job.id === id) : undefined));
}

export function deviceLabel(job: ServiceJob): string {
  return `${job.device.brand} ${job.device.model}`.trim();
}

export function toJobRow(
  job: ServiceJob,
  customers: Map<string, Customer>,
  technicians: Map<string, Technician>,
): JobRow {
  const customer = customers.get(job.customerId);
  const technician = job.technicianId ? technicians.get(job.technicianId) : undefined;
  return {
    ...job,
    customerName: customer?.name ?? "Unknown customer",
    customerMobile: customer?.mobile ?? "",
    customerEmail: customer?.email ?? "",
    technicianName: technician?.name ?? null,
    deviceLabel: deviceLabel(job),
  };
}

/** All jobs joined with their customer and technician, newest first. */
export function useJobRows(): JobRow[] {
  const jobs = useJobs();
  const customers = useCustomers();
  const technicians = useTechnicians();
  return useMemo(() => {
    const customerMap = new Map(customers.map((customer) => [customer.id, customer]));
    const technicianMap = new Map(technicians.map((technician) => [technician.id, technician]));
    return jobs
      .map((job) => toJobRow(job, customerMap, technicianMap))
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  }, [jobs, customers, technicians]);
}

/** Preview of the job number the next created job will receive. */
export function useNextJobNumber(): string {
  return useDb((db) =>
    formatJobNumber(
      db.settings.jobCard.prefix,
      db.settings.jobCard.includeYear,
      new Date().getFullYear(),
      db.counters.job + 1,
    ),
  );
}

export function useDeviceTypeLabel(job: ServiceJob | undefined): string {
  return job ? DEVICE_TYPE_CONFIG[job.device.type].label : "";
}

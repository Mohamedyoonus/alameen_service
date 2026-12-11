"use client";

import { useMemo } from "react";

import { useJobs, useTechnicians } from "@/hooks/use-db";

export interface TechnicianOption {
  id: string;
  name: string;
  specialization: string;
  activeJobs: number;
  status: "active" | "inactive";
}

/**
 * Technicians with their current workload, active first then by lightest load.
 * Inactive technicians are included only when `includeId` refers to one
 * (so an existing assignment still displays).
 */
export function useTechnicianOptions(includeId?: string | null): TechnicianOption[] {
  const technicians = useTechnicians();
  const jobs = useJobs();
  return useMemo(() => {
    const load = new Map<string, number>();
    for (const job of jobs) {
      if (job.technicianId && job.status !== "delivered") {
        load.set(job.technicianId, (load.get(job.technicianId) ?? 0) + 1);
      }
    }
    return technicians
      .filter((technician) => technician.status === "active" || technician.id === includeId)
      .map((technician) => ({
        id: technician.id,
        name: technician.name,
        specialization: technician.specialization,
        activeJobs: load.get(technician.id) ?? 0,
        status: technician.status,
      }))
      .sort((a, b) => a.activeJobs - b.activeJobs || a.name.localeCompare(b.name));
  }, [technicians, jobs, includeId]);
}

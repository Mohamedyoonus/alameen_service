import { updateDb } from "@/lib/db";
import type { TechnicianFormValues } from "@/schemas/technician.schema";
import { ApiError, mockRequest } from "@/services/api";
import type { Technician, TechnicianStatus } from "@/types";
import { formatTechnicianId } from "@/utils/ids";

function clean(input: TechnicianFormValues): TechnicianFormValues {
  return {
    name: input.name.trim(),
    mobile: input.mobile.trim(),
    email: input.email.trim().toLowerCase(),
    address: input.address.trim(),
    specialization: input.specialization.trim(),
    status: input.status,
  };
}

export const technicianService = {
  /** POST /technicians */
  create(input: TechnicianFormValues): Promise<Technician> {
    return mockRequest(() => {
      const values = clean(input);
      let created: Technician | undefined;
      updateDb((db) => {
        if (db.technicians.some((technician) => technician.email === values.email)) {
          throw new ApiError("A technician with this email already exists.", "email");
        }
        const sequence = db.counters.technician + 1;
        const now = new Date().toISOString();
        created = { id: formatTechnicianId(sequence), ...values, joinedAt: now, updatedAt: now };
        return {
          ...db,
          technicians: [...db.technicians, created],
          counters: { ...db.counters, technician: sequence },
        };
      });
      return created as Technician;
    });
  },

  /** PATCH /technicians/:id */
  update(id: string, input: TechnicianFormValues): Promise<Technician> {
    return mockRequest(() => {
      const values = clean(input);
      let updated: Technician | undefined;
      updateDb((db) => {
        const existing = db.technicians.find((technician) => technician.id === id);
        if (!existing) throw new ApiError("Technician not found.");
        if (db.technicians.some((technician) => technician.id !== id && technician.email === values.email)) {
          throw new ApiError("A technician with this email already exists.", "email");
        }
        updated = { ...existing, ...values, updatedAt: new Date().toISOString() };
        return {
          ...db,
          technicians: db.technicians.map((technician) =>
            technician.id === id ? (updated as Technician) : technician,
          ),
        };
      });
      return updated as Technician;
    });
  },

  /** PATCH /technicians/:id/status */
  setStatus(id: string, status: TechnicianStatus): Promise<Technician> {
    return mockRequest(() => {
      let updated: Technician | undefined;
      updateDb((db) => {
        const existing = db.technicians.find((technician) => technician.id === id);
        if (!existing) throw new ApiError("Technician not found.");
        updated = { ...existing, status, updatedAt: new Date().toISOString() };
        return {
          ...db,
          technicians: db.technicians.map((technician) =>
            technician.id === id ? (updated as Technician) : technician,
          ),
        };
      });
      return updated as Technician;
    });
  },
};

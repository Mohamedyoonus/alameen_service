import { STATUS_CONFIG } from "@/lib/constants";
import { updateDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import type { CustomerFormValues } from "@/schemas/customer.schema";
import { insertCustomer } from "@/services/customer.service";
import { ApiError, mockRequest } from "@/services/api";
import type {
  Database,
  DeviceInfo,
  JobEvent,
  ServiceJob,
  ServiceNote,
  ServiceStatus,
} from "@/types";
import { formatJobNumber, uid } from "@/utils/ids";

export type JobCustomerInput =
  | { mode: "existing"; id: string }
  | { mode: "new"; data: CustomerFormValues };

export interface CreateJobInput {
  customer: JobCustomerInput;
  device: DeviceInfo;
  complaint: string;
  deviceCondition: string;
  physicalDamage: string;
  additionalNotes: string;
  technicianId: string | null;
  receivedAt: string;
  status: Extract<ServiceStatus, "received" | "in_progress">;
}

export interface UpdateJobInput {
  customerId: string;
  device: DeviceInfo;
  complaint: string;
  deviceCondition: string;
  physicalDamage: string;
  additionalNotes: string;
  technicianId: string | null;
  receivedAt: string;
}

export interface ChangeStatusOptions {
  note?: string;
  /** Assign this technician as part of the same update. */
  technicianId?: string;
}

function actor(): string {
  return getSession()?.name ?? "System";
}

function event(type: JobEvent["type"], message: string, at: string, by: string, status?: ServiceStatus): JobEvent {
  return { id: uid("evt"), type, at, by, message, status };
}

function getJob(db: Database, id: string): ServiceJob {
  const job = db.jobs.find((item) => item.id === id);
  if (!job) throw new ApiError("Service job not found.");
  return job;
}

function assertActiveTechnician(db: Database, technicianId: string | null): void {
  if (!technicianId) return;
  const technician = db.technicians.find((item) => item.id === technicianId);
  if (!technician) throw new ApiError("Selected technician was not found.", "technicianId");
  if (technician.status !== "active") {
    throw new ApiError(`${technician.name} is inactive and cannot be assigned new work.`, "technicianId");
  }
}

function technicianName(db: Database, technicianId: string | null): string {
  if (!technicianId) return "Unassigned";
  return db.technicians.find((item) => item.id === technicianId)?.name ?? "Unknown technician";
}

function replaceJob(db: Database, job: ServiceJob): Database {
  return { ...db, jobs: db.jobs.map((item) => (item.id === job.id ? job : item)) };
}

function cleanDevice(device: DeviceInfo): DeviceInfo {
  return {
    type: device.type,
    brand: device.brand.trim(),
    model: device.model.trim(),
    serialNumber: device.serialNumber.trim(),
    accessories: [...device.accessories],
    otherAccessories: device.otherAccessories.trim(),
  };
}

export const jobService = {
  /** POST /service-jobs */
  create(input: CreateJobInput): Promise<ServiceJob> {
    return mockRequest(() => {
      let created: ServiceJob | undefined;
      updateDb((current) => {
        let db = current;
        const now = new Date().toISOString();
        const by = actor();

        let customerId: string;
        if (input.customer.mode === "new") {
          const result = insertCustomer(db, input.customer.data, now);
          db = result.db;
          customerId = result.customer.id;
        } else {
          customerId = input.customer.id;
          if (!db.customers.some((customer) => customer.id === customerId)) {
            throw new ApiError("Selected customer was not found.");
          }
        }

        assertActiveTechnician(db, input.technicianId);
        if (input.status === "in_progress" && !input.technicianId) {
          throw new ApiError("Assign a technician before starting work.", "technicianId");
        }

        const { prefix, includeYear } = db.settings.jobCard;
        const year = new Date(input.receivedAt).getFullYear();
        let sequence = db.counters.job + 1;
        let jobNumber = formatJobNumber(prefix, includeYear, year, sequence);
        while (db.jobs.some((job) => job.jobNumber === jobNumber)) {
          sequence += 1;
          jobNumber = formatJobNumber(prefix, includeYear, year, sequence);
        }

        const events: JobEvent[] = [
          event("created", "Job created and device received at the front desk", input.receivedAt, by, "received"),
        ];
        const statusHistory: ServiceJob["statusHistory"] = [
          { status: "received", changedAt: input.receivedAt, changedBy: by },
        ];
        if (input.technicianId) {
          events.push(event("technician_assigned", `Assigned to ${technicianName(db, input.technicianId)}`, now, by));
        }
        if (input.status === "in_progress") {
          statusHistory.push({ status: "in_progress", changedAt: now, changedBy: by });
          events.push(event("status_changed", "Status changed to In Progress", now, by, "in_progress"));
        }

        created = {
          id: uid("job"),
          jobNumber,
          customerId,
          device: cleanDevice(input.device),
          complaint: input.complaint.trim(),
          deviceCondition: input.deviceCondition,
          physicalDamage: input.physicalDamage.trim(),
          additionalNotes: input.additionalNotes.trim(),
          technicianId: input.technicianId,
          receivedAt: input.receivedAt,
          status: input.status,
          statusHistory,
          notes: [],
          events,
          createdAt: now,
          updatedAt: now,
        };

        return {
          ...db,
          jobs: [...db.jobs, created],
          counters: { ...db.counters, job: sequence },
        };
      });
      return created as ServiceJob;
    });
  },

  /** PATCH /service-jobs/:id */
  update(id: string, input: UpdateJobInput): Promise<ServiceJob> {
    return mockRequest(() => {
      let updated: ServiceJob | undefined;
      updateDb((db) => {
        const job = getJob(db, id);
        if (!db.customers.some((customer) => customer.id === input.customerId)) {
          throw new ApiError("Selected customer was not found.");
        }
        if (input.technicianId !== job.technicianId) {
          assertActiveTechnician(db, input.technicianId);
          if (!input.technicianId && job.status !== "received") {
            throw new ApiError("A job in progress must keep an assigned technician.", "technicianId");
          }
        }

        const now = new Date().toISOString();
        const by = actor();
        const events = [...job.events];
        if (input.technicianId !== job.technicianId) {
          events.push(
            event(
              "technician_assigned",
              job.technicianId
                ? `Reassigned from ${technicianName(db, job.technicianId)} to ${technicianName(db, input.technicianId)}`
                : `Assigned to ${technicianName(db, input.technicianId)}`,
              now,
              by,
            ),
          );
        }
        events.push(event("updated", "Job details updated", now, by));

        const statusHistory = job.statusHistory.map((entry, index) =>
          index === 0 && entry.status === "received" ? { ...entry, changedAt: input.receivedAt } : entry,
        );

        updated = {
          ...job,
          customerId: input.customerId,
          device: cleanDevice(input.device),
          complaint: input.complaint.trim(),
          deviceCondition: input.deviceCondition,
          physicalDamage: input.physicalDamage.trim(),
          additionalNotes: input.additionalNotes.trim(),
          technicianId: input.technicianId,
          receivedAt: input.receivedAt,
          statusHistory,
          events,
          updatedAt: now,
        };
        return replaceJob(db, updated);
      });
      return updated as ServiceJob;
    });
  },

  /** POST /service-jobs/:id/status */
  changeStatus(id: string, status: ServiceStatus, options: ChangeStatusOptions = {}): Promise<ServiceJob> {
    return mockRequest(() => {
      let updated: ServiceJob | undefined;
      updateDb((db) => {
        const job = getJob(db, id);
        if (job.status === "delivered") {
          throw new ApiError("This job has been delivered and is closed.");
        }
        if (job.status === status) {
          throw new ApiError(`This job is already ${STATUS_CONFIG[status].label}.`);
        }

        const now = new Date().toISOString();
        const by = actor();
        const events = [...job.events];
        let technicianId = job.technicianId;

        if (options.technicianId && options.technicianId !== job.technicianId) {
          assertActiveTechnician(db, options.technicianId);
          events.push(
            event(
              "technician_assigned",
              job.technicianId
                ? `Reassigned from ${technicianName(db, job.technicianId)} to ${technicianName(db, options.technicianId)}`
                : `Assigned to ${technicianName(db, options.technicianId)}`,
              now,
              by,
            ),
          );
          technicianId = options.technicianId;
        }

        if (status !== "received" && !technicianId) {
          throw new ApiError("Assign a technician before moving this job forward.", "technicianId");
        }

        const note = options.note?.trim();
        events.push(
          event(
            "status_changed",
            `Status changed from ${STATUS_CONFIG[job.status].label} to ${STATUS_CONFIG[status].label}`,
            now,
            by,
            status,
          ),
        );
        const notes: ServiceNote[] = [...job.notes];
        if (note) {
          notes.push({ id: uid("note"), text: note, author: by, createdAt: now });
          events.push(event("note_added", note, now, by));
        }

        updated = {
          ...job,
          status,
          technicianId,
          statusHistory: [...job.statusHistory, { status, changedAt: now, changedBy: by, note }],
          notes,
          events,
          updatedAt: now,
        };
        return replaceJob(db, updated);
      });
      return updated as ServiceJob;
    });
  },

  /** POST /service-jobs/:id/assign */
  assignTechnician(id: string, technicianId: string, note?: string): Promise<ServiceJob> {
    return mockRequest(() => {
      let updated: ServiceJob | undefined;
      updateDb((db) => {
        const job = getJob(db, id);
        if (job.status === "delivered") throw new ApiError("This job has been delivered and is closed.");
        if (job.technicianId === technicianId) {
          throw new ApiError(`This job is already assigned to ${technicianName(db, technicianId)}.`);
        }
        assertActiveTechnician(db, technicianId);

        const now = new Date().toISOString();
        const by = actor();
        const events = [
          ...job.events,
          event(
            "technician_assigned",
            job.technicianId
              ? `Reassigned from ${technicianName(db, job.technicianId)} to ${technicianName(db, technicianId)}`
              : `Assigned to ${technicianName(db, technicianId)}`,
            now,
            by,
          ),
        ];
        const notes = [...job.notes];
        const text = note?.trim();
        if (text) {
          notes.push({ id: uid("note"), text, author: by, createdAt: now });
          events.push(event("note_added", text, now, by));
        }
        updated = { ...job, technicianId, events, notes, updatedAt: now };
        return replaceJob(db, updated);
      });
      return updated as ServiceJob;
    });
  },

  /** POST /service-jobs/:id/notes */
  addNote(id: string, text: string): Promise<ServiceNote> {
    return mockRequest(() => {
      const value = text.trim();
      if (value.length < 2) throw new ApiError("Note is too short.", "text");
      let created: ServiceNote | undefined;
      updateDb((db) => {
        const job = getJob(db, id);
        const now = new Date().toISOString();
        const by = actor();
        created = { id: uid("note"), text: value, author: by, createdAt: now };
        return replaceJob(db, {
          ...job,
          notes: [...job.notes, created],
          events: [...job.events, event("note_added", value, now, by)],
          updatedAt: now,
        });
      });
      return created as ServiceNote;
    });
  },
};

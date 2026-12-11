import { addHours, startOfDay, subDays, subMonths } from "date-fns";

import { CUSTOMER_SEEDS } from "@/data/customers";
import { DEFAULT_SETTINGS, DEFAULT_USERS } from "@/data/defaults";
import { SERVICE_JOB_SEEDS, type ServiceJobSeed } from "@/data/service-jobs";
import { TECHNICIAN_SEEDS } from "@/data/technicians";
import { STATUS_CONFIG } from "@/lib/constants";
import type {
  Customer,
  Database,
  JobEvent,
  ServiceJob,
  ServiceNote,
  ServiceStatus,
  StatusChange,
  Technician,
} from "@/types";
import { formatCustomerId, formatJobNumber, formatTechnicianId } from "@/utils/ids";

// Bumped when the sample data shape or branding changes; older browser data is re-seeded.
export const DB_VERSION = 2;

const RECEPTIONIST = DEFAULT_USERS[1].name;

/**
 * Builds the demo database relative to `now`, so dates always look recent.
 * The output is deterministic for a given `now`.
 */
export function createSeedDatabase(now: Date): Database {
  const latest = new Date(now.getTime() - 5 * 60 * 1000);
  let clampOffset = 0;

  /** Keep generated timestamps in the past and in order. */
  const clamp = (date: Date, notBefore?: Date): Date => {
    let value = date;
    if (value > latest) {
      clampOffset += 1;
      value = new Date(latest.getTime() - clampOffset * 7 * 60 * 1000);
    }
    if (notBefore && value <= notBefore) value = new Date(notBefore.getTime() + 60 * 1000);
    return value > latest ? latest : value;
  };

  // ---------- Technicians ----------
  const technicians: Technician[] = TECHNICIAN_SEEDS.map((seed, index) => {
    const joinedAt = startOfDay(subMonths(now, seed.joinedMonthsAgo)).toISOString();
    return {
      id: formatTechnicianId(index + 1),
      name: seed.name,
      mobile: seed.mobile,
      email: seed.email,
      address: seed.address,
      specialization: seed.specialization,
      status: seed.status,
      joinedAt,
      updatedAt: joinedAt,
    };
  });

  // ---------- Jobs (ordered oldest first so job numbers are chronological) ----------
  const receivedTimes = SERVICE_JOB_SEEDS.map((seed) =>
    clamp(addHours(startOfDay(subDays(now, seed.daysAgo)), seed.hour)),
  );
  const order = SERVICE_JOB_SEEDS.map((_, index) => index).sort(
    (a, b) => receivedTimes[a].getTime() - receivedTimes[b].getTime(),
  );

  // First visit per customer decides the registration date.
  const firstVisit = new Map<number, Date>();
  for (const index of order) {
    const seed = SERVICE_JOB_SEEDS[index];
    if (!firstVisit.has(seed.customer)) firstVisit.set(seed.customer, receivedTimes[index]);
  }

  // ---------- Customers (IDs assigned in registration order) ----------
  const customerDates = CUSTOMER_SEEDS.map((_, index) => {
    const visit = firstVisit.get(index);
    // Customers without jobs registered a while ago (enquiries / previous visits).
    return visit ?? addHours(startOfDay(subDays(now, 20 + index * 3)), 11);
  });
  const customerOrder = CUSTOMER_SEEDS.map((_, index) => index).sort(
    (a, b) => customerDates[a].getTime() - customerDates[b].getTime(),
  );
  const customerIdBySeed = new Map<number, string>();
  const customers: Customer[] = customerOrder.map((seedIndex, position) => {
    const seed = CUSTOMER_SEEDS[seedIndex];
    const id = formatCustomerId(position + 1);
    customerIdBySeed.set(seedIndex, id);
    const createdAt = new Date(customerDates[seedIndex].getTime() - 2 * 60 * 1000).toISOString();
    return { id, ...seed, createdAt, updatedAt: createdAt };
  });

  let noteCounter = 0;
  let eventCounter = 0;
  const jobs: ServiceJob[] = order.map((seedIndex, position) => {
    const seed = SERVICE_JOB_SEEDS[seedIndex];
    const receivedAt = receivedTimes[seedIndex];
    const technician = seed.technician === null ? null : technicians[seed.technician];
    const sequence = position + 1;

    const statusHistory: StatusChange[] = [
      { status: "received", changedAt: receivedAt.toISOString(), changedBy: RECEPTIONIST },
    ];
    const events: JobEvent[] = [];
    const notes: ServiceNote[] = [];
    const event = (type: JobEvent["type"], at: Date, by: string, message: string, status?: ServiceStatus) => {
      eventCounter += 1;
      events.push({ id: `evt_seed_${eventCounter}`, type, at: at.toISOString(), by, message, status });
    };

    event("created", receivedAt, RECEPTIONIST, "Job created and device received at the front desk", "received");

    let cursor = receivedAt;
    if (technician) {
      cursor = clamp(addHours(receivedAt, 0.2), receivedAt);
      event("technician_assigned", cursor, RECEPTIONIST, `Assigned to ${technician.name}`);
    }

    const advance = (status: ServiceStatus, hours: number | undefined, by: string) => {
      const at = clamp(addHours(receivedAt, hours ?? 1), cursor);
      cursor = at;
      statusHistory.push({ status, changedAt: at.toISOString(), changedBy: by });
      event("status_changed", at, by, `Status changed to ${STATUS_CONFIG[status].label}`, status);
      return at;
    };

    const technicianName = technician?.name ?? RECEPTIONIST;
    const reached = (status: ServiceStatus) => statusRank(seed.status) >= statusRank(status);

    const addSeedNotes = (job: ServiceJobSeed, from: Date, to: Date) => {
      const list = job.serviceNotes ?? [];
      const span = Math.max(to.getTime() - from.getTime(), 60 * 60 * 1000);
      list.forEach((text, index) => {
        const at = clamp(new Date(from.getTime() + (span * (index + 1)) / (list.length + 1)), from);
        noteCounter += 1;
        notes.push({ id: `note_seed_${noteCounter}`, text, author: technicianName, createdAt: at.toISOString() });
        event("note_added", at, technicianName, text);
      });
    };

    if (reached("in_progress")) {
      const startedAt = advance("in_progress", seed.startH, technicianName);
      const endHours = reached("ready") ? seed.readyH ?? (seed.startH ?? 1) + 24 : undefined;
      addSeedNotes(seed, startedAt, endHours ? addHours(receivedAt, endHours) : latest);
    }
    if (reached("ready")) advance("ready", seed.readyH, technicianName);
    if (reached("delivered")) advance("delivered", seed.deliveredH, RECEPTIONIST);

    events.sort((a, b) => a.at.localeCompare(b.at));
    const updatedAt = events[events.length - 1]?.at ?? receivedAt.toISOString();

    return {
      id: `job_${String(sequence).padStart(4, "0")}`,
      jobNumber: formatJobNumber(
        DEFAULT_SETTINGS.jobCard.prefix,
        DEFAULT_SETTINGS.jobCard.includeYear,
        receivedAt.getFullYear(),
        sequence,
      ),
      customerId: customerIdBySeed.get(seed.customer) ?? customers[0].id,
      device: {
        type: seed.type,
        brand: seed.brand,
        model: seed.model,
        serialNumber: seed.serial,
        accessories: seed.accessories,
        otherAccessories: seed.otherAccessories ?? "",
      },
      complaint: seed.complaint,
      deviceCondition: seed.condition,
      physicalDamage: seed.damage,
      additionalNotes: seed.notes,
      technicianId: technician?.id ?? null,
      receivedAt: receivedAt.toISOString(),
      status: seed.status,
      statusHistory,
      notes,
      events,
      createdAt: receivedAt.toISOString(),
      updatedAt,
    };
  });

  return {
    version: DB_VERSION,
    customers,
    technicians,
    jobs,
    users: DEFAULT_USERS.map((user) => ({ ...user })),
    settings: structuredClone(DEFAULT_SETTINGS),
    counters: {
      customer: customers.length,
      technician: technicians.length,
      job: jobs.length,
    },
  };
}

function statusRank(status: ServiceStatus): number {
  return ["received", "in_progress", "ready", "delivered"].indexOf(status);
}

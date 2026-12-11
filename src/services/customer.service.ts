import { getDb, updateDb } from "@/lib/db";
import type { CustomerFormValues } from "@/schemas/customer.schema";
import { ApiError, mockRequest } from "@/services/api";
import type { Customer, Database } from "@/types";
import { normalizePhone } from "@/utils/format";
import { formatCustomerId } from "@/utils/ids";

function clean(input: CustomerFormValues): CustomerFormValues {
  return {
    name: input.name.trim(),
    mobile: input.mobile.trim(),
    email: input.email.trim().toLowerCase(),
    address: input.address.trim(),
  };
}

function assertUniqueMobile(db: Database, mobile: string, exceptId?: string): void {
  const target = normalizePhone(mobile);
  const duplicate = db.customers.find(
    (customer) => customer.id !== exceptId && normalizePhone(customer.mobile) === target,
  );
  if (duplicate) {
    throw new ApiError(
      `This mobile number is already registered to ${duplicate.name} (${duplicate.id}).`,
      "mobile",
    );
  }
}

/** Synchronous create used inside other mutations (e.g. new service jobs). */
export function insertCustomer(db: Database, input: CustomerFormValues, now: string): { db: Database; customer: Customer } {
  const values = clean(input);
  assertUniqueMobile(db, values.mobile);
  const sequence = db.counters.customer + 1;
  const customer: Customer = {
    id: formatCustomerId(sequence),
    ...values,
    createdAt: now,
    updatedAt: now,
  };
  return {
    customer,
    db: {
      ...db,
      customers: [...db.customers, customer],
      counters: { ...db.counters, customer: sequence },
    },
  };
}

export const customerService = {
  /** POST /customers */
  create(input: CustomerFormValues): Promise<Customer> {
    return mockRequest(() => {
      let created: Customer | undefined;
      updateDb((db) => {
        const result = insertCustomer(db, input, new Date().toISOString());
        created = result.customer;
        return result.db;
      });
      return created as Customer;
    });
  },

  /** PATCH /customers/:id */
  update(id: string, input: CustomerFormValues): Promise<Customer> {
    return mockRequest(() => {
      const values = clean(input);
      let updated: Customer | undefined;
      updateDb((db) => {
        const existing = db.customers.find((customer) => customer.id === id);
        if (!existing) throw new ApiError("Customer not found.");
        assertUniqueMobile(db, values.mobile, id);
        updated = { ...existing, ...values, updatedAt: new Date().toISOString() };
        return {
          ...db,
          customers: db.customers.map((customer) => (customer.id === id ? (updated as Customer) : customer)),
        };
      });
      return updated as Customer;
    });
  },

  /** DELETE /customers/:id — blocked while service jobs reference the customer. */
  remove(id: string): Promise<void> {
    return mockRequest(() => {
      updateDb((db) => {
        const jobCount = db.jobs.filter((job) => job.customerId === id).length;
        if (jobCount > 0) {
          throw new ApiError(
            `This customer has ${jobCount} service job${jobCount === 1 ? "" : "s"} and cannot be deleted.`,
          );
        }
        if (!db.customers.some((customer) => customer.id === id)) {
          throw new ApiError("Customer not found.");
        }
        return { ...db, customers: db.customers.filter((customer) => customer.id !== id) };
      });
    });
  },

  findByMobile(mobile: string): Customer | undefined {
    const target = normalizePhone(mobile);
    return getDb().customers.find((customer) => normalizePhone(customer.mobile) === target);
  },
};

import { endOfDay } from "date-fns";
import { z } from "zod";

import { customerSchema } from "@/schemas/customer.schema";
import { fromDateInputValue } from "@/utils/date";

/**
 * The form is split into the four sections of the screen. Cross-field rules
 * live on the section objects so each section validates independently of the
 * others (zod skips an object's refinements when its own fields fail).
 */

const customerSection = z
  .object({
    mode: z.enum(["existing", "new"]),
    id: z.string(),
    name: z.string(),
    mobile: z.string(),
    email: z.string(),
    address: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.mode === "existing") {
      if (!value.id) {
        ctx.addIssue({ code: "custom", path: ["id"], message: "Select an existing customer or add a new one" });
      }
      return;
    }
    const result = customerSchema.safeParse(value);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
      }
    }
  });

const deviceSection = z.object({
  type: z.enum(["laptop", "desktop"]),
  brand: z.string().min(1, "Select the brand"),
  otherBrand: z.string().trim().max(40, "Brand must be 40 characters or fewer"),
  model: z.string().trim().min(1, "Model is required").max(80, "Model must be 80 characters or fewer"),
  serialNumber: z.string().trim().max(60, "Serial number must be 60 characters or fewer"),
  accessories: z.array(z.string()),
  otherAccessories: z.string().trim().max(200, "Keep this under 200 characters"),
}).superRefine((value, ctx) => {
  if (value.brand === "Other" && value.otherBrand.trim().length < 2) {
    ctx.addIssue({ code: "custom", path: ["otherBrand"], message: "Enter the brand name" });
  }
});

const complaintSection = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Describe the complaint in at least 10 characters")
    .max(1000, "Keep the complaint under 1000 characters"),
  condition: z.string().min(1, "Select the initial device condition"),
  physicalDamage: z.string().trim().max(500, "Keep this under 500 characters"),
  additionalNotes: z.string().trim().max(500, "Keep this under 500 characters"),
});

const serviceSection = z
  .object({
    technicianId: z.string(),
    receivedDate: z.string(),
    status: z.enum(["received", "in_progress"]),
  })
  .superRefine((value, ctx) => {
    const date = fromDateInputValue(value.receivedDate);
    if (!date) {
      ctx.addIssue({ code: "custom", path: ["receivedDate"], message: "Select the received date" });
    } else if (date > endOfDay(new Date())) {
      ctx.addIssue({ code: "custom", path: ["receivedDate"], message: "Received date cannot be in the future" });
    }
    if (value.status === "in_progress" && !value.technicianId) {
      ctx.addIssue({
        code: "custom",
        path: ["technicianId"],
        message: "Assign a technician to start work immediately",
      });
    }
  });

export const serviceJobSchema = z.object({
  customer: customerSection,
  device: deviceSection,
  complaint: complaintSection,
  service: serviceSection,
});

export type ServiceJobFormValues = z.infer<typeof serviceJobSchema>;

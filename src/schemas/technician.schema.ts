import { z } from "zod";

import { addressField, mobileField, nameField, requiredEmailField } from "@/schemas/common";

export const technicianSchema = z.object({
  name: nameField("Full name"),
  mobile: mobileField,
  email: requiredEmailField,
  address: addressField,
  specialization: z.string().trim().min(1, "Select a specialization"),
  status: z.enum(["active", "inactive"]),
});

export type TechnicianFormValues = z.infer<typeof technicianSchema>;

export const emptyTechnicianValues: TechnicianFormValues = {
  name: "",
  mobile: "",
  email: "",
  address: "",
  specialization: "",
  status: "active",
};

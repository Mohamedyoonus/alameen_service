import { z } from "zod";

import { addressField, mobileField, nameField, optionalEmailField } from "@/schemas/common";

export const customerSchema = z.object({
  name: nameField("Full name"),
  mobile: mobileField,
  email: optionalEmailField,
  address: addressField,
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

export const emptyCustomerValues: CustomerFormValues = {
  name: "",
  mobile: "",
  email: "",
  address: "",
};

import { z } from "zod";

import { addressField, mobileField, nameField, optionalEmailField, requiredEmailField } from "@/schemas/common";

export const businessSettingsSchema = z.object({
  name: z.string().trim().min(2, "Business name is required").max(60, "Keep the name under 60 characters"),
  tagline: z.string().trim().max(80, "Keep the tagline under 80 characters"),
  phone: mobileField,
  email: optionalEmailField,
  address: addressField.refine((value) => value.length >= 5, "Address is required"),
  website: z.string().trim().max(80, "Keep the website under 80 characters"),
});
export type BusinessSettingsValues = z.infer<typeof businessSettingsSchema>;

export const jobCardSettingsSchema = z.object({
  prefix: z
    .string()
    .trim()
    .min(1, "Prefix is required")
    .max(6, "Use up to 6 characters")
    .regex(/^[A-Za-z0-9]+$/, "Use letters and numbers only"),
  includeYear: z.boolean(),
  showTechnician: z.boolean(),
  terms: z.string().trim().max(2000, "Keep the terms under 2000 characters"),
  footerNote: z.string().trim().max(200, "Keep the footer note under 200 characters"),
});
export type JobCardSettingsValues = z.infer<typeof jobCardSettingsSchema>;

export const profileSchema = z.object({
  name: nameField("Full name"),
  email: requiredEmailField,
  phone: z.string().trim().max(20, "Phone must be 20 characters or fewer"),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(6, "Use at least 6 characters").max(64, "Use at most 64 characters"),
    confirmPassword: z.string().min(1, "Confirm the new password"),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
export type PasswordValues = z.infer<typeof passwordSchema>;

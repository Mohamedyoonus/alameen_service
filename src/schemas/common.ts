import { z } from "zod";

const PHONE_PATTERN = /^\+?[\d\s()-]+$/;

export const nameField = (label = "Name") =>
  z
    .string()
    .trim()
    .min(2, `${label} must be at least 2 characters`)
    .max(80, `${label} must be 80 characters or fewer`);

export const mobileField = z
  .string()
  .trim()
  .min(1, "Mobile number is required")
  .regex(PHONE_PATTERN, "Use digits only (spaces, +, - and brackets are allowed)")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
  }, "Mobile number must have 7 to 15 digits");

export const optionalEmailField = z
  .string()
  .trim()
  .max(120, "Email must be 120 characters or fewer")
  .refine((value) => value === "" || z.email().safeParse(value).success, "Enter a valid email address");

export const requiredEmailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(120, "Email must be 120 characters or fewer")
  .refine((value) => z.email().safeParse(value).success, "Enter a valid email address");

export const addressField = z.string().trim().max(250, "Address must be 250 characters or fewer");

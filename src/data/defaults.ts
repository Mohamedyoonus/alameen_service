import type { AppSettings, UserAccount } from "@/types";

export const DEFAULT_TERMS = [
  "Please present this job card at the time of delivery. Devices are handed over only against this job card.",
  "The service center is not responsible for loss of data. Customers are advised to back up all data before handing over the device.",
  "Estimated repair time is indicative and may vary depending on the availability of parts.",
  "Additional faults found during repair will be informed to the customer before any further work is carried out.",
  "Physical damage, liquid damage and previously opened devices are not covered under any warranty.",
  "Devices not collected within 30 days of the 'Ready for Delivery' intimation may be disposed of without further notice.",
].join("\n");

export const DEFAULT_SETTINGS: AppSettings = {
  business: {
    name: "Al Ameen Computers",
    tagline: "Laptop & Desktop Service Center",
    // Drop the logo file at public/brand/logo.png; an "AC" monogram shows until then.
    logo: "/brand/logo.png",
    phone: "98470 11220",
    email: "support@alameencomputers.com",
    address: "Shop 12, Tech Plaza, Main Road, City Center",
    website: "www.alameencomputers.com",
  },
  jobCard: {
    prefix: "SC",
    includeYear: true,
    terms: DEFAULT_TERMS,
    footerNote:
      "Thank you for choosing us. Please bring this job card when collecting your device.",
    showTechnician: true,
  },
  preferences: {
    dateFormat: "dd MMM yyyy",
    pageSize: 10,
    compactTables: false,
  },
};

/** Mock accounts for the frontend-only login. */
export const DEFAULT_USERS: UserAccount[] = [
  {
    id: "USR-001",
    username: "admin",
    password: "admin123",
    name: "Rashid Hamza",
    email: "admin@alameencomputers.com",
    phone: "98470 11221",
    role: "Administrator",
  },
  {
    id: "USR-002",
    username: "reception",
    password: "reception123",
    name: "Neha Suresh",
    email: "reception@alameencomputers.com",
    phone: "98470 11222",
    role: "Receptionist",
  },
];

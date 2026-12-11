import type { TechnicianStatus } from "@/types";

/** Raw sample technicians. IDs and joining dates are assigned by the seeder. */
export interface TechnicianSeed {
  name: string;
  mobile: string;
  email: string;
  address: string;
  specialization: string;
  status: TechnicianStatus;
  /** How many months ago the technician joined. */
  joinedMonthsAgo: number;
}

export const TECHNICIAN_SEEDS: TechnicianSeed[] = [
  { name: "Shameer Ahmed", mobile: "98471 30021", email: "shameer@alameencomputers.com", address: "Green Park Colony, Ward 4", specialization: "Laptop chip-level repair", status: "active", joinedMonthsAgo: 46 },
  { name: "Vishnu Prasad", mobile: "94472 18845", email: "vishnu@alameencomputers.com", address: "Kovil Street, East Side", specialization: "Motherboard & BGA rework", status: "active", joinedMonthsAgo: 38 },
  { name: "Nikhil Joseph", mobile: "97473 55190", email: "nikhil@alameencomputers.com", address: "Mission Quarters, Church Road", specialization: "Desktop hardware & assembly", status: "active", joinedMonthsAgo: 31 },
  { name: "Riyas Muhammed", mobile: "99474 62308", email: "riyas@alameencomputers.com", address: "Bazaar Road, Old Town", specialization: "Display & panel replacement", status: "active", joinedMonthsAgo: 27 },
  { name: "Anoop Kumar", mobile: "90475 71436", email: "anoop@alameencomputers.com", address: "Sreenivas Lane, North End", specialization: "Software, OS & data recovery", status: "active", joinedMonthsAgo: 22 },
  { name: "Jasmine Thomas", mobile: "81296 40277", email: "jasmine@alameencomputers.com", address: "Lake Road, Riverside", specialization: "General diagnostics", status: "active", joinedMonthsAgo: 15 },
  { name: "Faizal Rahman", mobile: "98477 29914", email: "faizal@alameencomputers.com", address: "Masjid Road, South Market", specialization: "Networking & peripherals", status: "active", joinedMonthsAgo: 9 },
  { name: "Midhun Raj", mobile: "94478 83652", email: "midhun@alameencomputers.com", address: "Hill View Road, West Fort", specialization: "Laptop chip-level repair", status: "inactive", joinedMonthsAgo: 34 },
];

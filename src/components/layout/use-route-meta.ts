"use client";

import { usePathname } from "next/navigation";

import { useCustomer, useJob, useTechnician } from "@/hooks/use-db";
import { APP_NAME } from "@/lib/constants";

export interface Crumb {
  label: string;
  href?: string;
}

export interface RouteMeta {
  title: string;
  crumbs: Crumb[];
}

const HOME: Crumb = { label: "Home", href: "/dashboard" };
const JOBS: Crumb = { label: "Service Jobs", href: "/service" };

/** Title and breadcrumbs for the current route, resolving record names from the store. */
export function useRouteMeta(): RouteMeta {
  const pathname = usePathname();
  const [section, id, action] = pathname.split("/").filter(Boolean);

  const job = useJob(section === "service" && id !== "new" ? id : undefined);
  const customer = useCustomer(section === "customers" ? id : undefined);
  const technician = useTechnician(section === "technicians" ? id : undefined);

  switch (section) {
    case "dashboard":
      return { title: "Dashboard", crumbs: [HOME, { label: "Dashboard" }] };
    case "customers":
      if (id) {
        const name = customer?.name ?? "Customer";
        return {
          title: name,
          crumbs: [HOME, { label: "Customers", href: "/customers" }, { label: name }],
        };
      }
      return { title: "Customers", crumbs: [HOME, { label: "Customers" }] };
    case "service":
      if (id === "new") return { title: "New Service", crumbs: [HOME, JOBS, { label: "New Service" }] };
      if (id) {
        const number = job?.jobNumber ?? "Job";
        if (action === "edit") {
          return {
            title: `Edit ${number}`,
            crumbs: [HOME, JOBS, { label: number, href: `/service/${id}` }, { label: "Edit" }],
          };
        }
        return { title: number, crumbs: [HOME, JOBS, { label: number }] };
      }
      return { title: "All Service Jobs", crumbs: [HOME, { label: "Service Jobs" }] };
    case "pending-services":
      return { title: "Pending Services", crumbs: [HOME, JOBS, { label: "Pending" }] };
    case "completed-services":
      return { title: "Completed Services", crumbs: [HOME, JOBS, { label: "Completed" }] };
    case "technicians":
      if (id) {
        const name = technician?.name ?? "Technician";
        return {
          title: name,
          crumbs: [HOME, { label: "Technicians", href: "/technicians" }, { label: name }],
        };
      }
      return { title: "Technicians", crumbs: [HOME, { label: "Technicians" }] };
    case "reports":
      return { title: "Service Reports", crumbs: [HOME, { label: "Reports" }] };
    case "settings":
      return { title: "Settings", crumbs: [HOME, { label: "Settings" }] };
    default:
      return { title: APP_NAME, crumbs: [HOME] };
  }
}

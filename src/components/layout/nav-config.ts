import {
  ChartColumn,
  ClipboardList,
  FilePlus,
  Hourglass,
  LayoutDashboard,
  PackageCheck,
  Settings,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Shows the count of jobs not yet delivered. */
  badge?: "pending";
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Customers", href: "/customers", icon: Users },
    ],
  },
  {
    label: "Service Desk",
    items: [
      { title: "New Service", href: "/service/new", icon: FilePlus },
      { title: "All Service Jobs", href: "/service", icon: ClipboardList },
      { title: "Pending Services", href: "/pending-services", icon: Hourglass, badge: "pending" },
      { title: "Completed Services", href: "/completed-services", icon: PackageCheck },
    ],
  },
  {
    label: "Management",
    items: [
      { title: "Technicians", href: "/technicians", icon: UserCog },
      { title: "Service Reports", href: "/reports", icon: ChartColumn },
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);

/** The nav item whose href is the longest prefix of the current path. */
export function getActiveNavHref(pathname: string): string | null {
  let best: string | null = null;
  for (const item of NAV_ITEMS) {
    const matches = pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (matches && (!best || item.href.length > best.length)) best = item.href;
  }
  return best;
}

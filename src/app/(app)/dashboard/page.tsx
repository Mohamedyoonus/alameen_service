import type { Metadata } from "next";

import { DashboardView } from "@/components/dashboard/dashboard-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <ClientPage>
      <DashboardView />
    </ClientPage>
  );
}

import type { Metadata } from "next";

import { ReportsView } from "@/components/reports/reports-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Service Reports" };

export default function ReportsPage() {
  return (
    <ClientPage>
      <ReportsView />
    </ClientPage>
  );
}

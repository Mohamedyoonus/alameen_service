import type { Metadata } from "next";

import { AllJobsView } from "@/components/service/all-jobs-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "All Service Jobs" };

export default function ServiceJobsPage() {
  return (
    <ClientPage>
      <AllJobsView />
    </ClientPage>
  );
}

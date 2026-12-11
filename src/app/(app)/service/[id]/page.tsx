import type { Metadata } from "next";

import { JobDetailsView } from "@/components/service/job-details-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Service Job Details" };

export default function ServiceJobPage() {
  return (
    <ClientPage>
      <JobDetailsView />
    </ClientPage>
  );
}

import type { Metadata } from "next";

import { JobCardPrintView } from "@/components/service/job-card-print-view";
import { ClientPage } from "@/components/shared/client-page";
import { FullPageLoader } from "@/components/shared/loading-state";

export const metadata: Metadata = { title: "Job Card" };

export default function JobCardPrintPage() {
  return (
    <ClientPage fallback={<FullPageLoader label="Preparing job card…" />}>
      <JobCardPrintView />
    </ClientPage>
  );
}

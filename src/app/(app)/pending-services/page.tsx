import type { Metadata } from "next";

import { PendingServicesView } from "@/components/service/pending-services-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Pending Services" };

export default function PendingServicesPage() {
  return (
    <ClientPage>
      <PendingServicesView />
    </ClientPage>
  );
}

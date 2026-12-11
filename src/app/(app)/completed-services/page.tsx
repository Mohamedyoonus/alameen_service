import type { Metadata } from "next";

import { CompletedServicesView } from "@/components/service/completed-services-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Completed Services" };

export default function CompletedServicesPage() {
  return (
    <ClientPage>
      <CompletedServicesView />
    </ClientPage>
  );
}

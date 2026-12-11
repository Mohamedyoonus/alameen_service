import type { Metadata } from "next";

import { NewServiceView } from "@/components/service/new-service-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "New Service" };

export default function NewServicePage() {
  return (
    <ClientPage>
      <NewServiceView />
    </ClientPage>
  );
}

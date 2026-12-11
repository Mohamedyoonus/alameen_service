import type { Metadata } from "next";

import { ClientPage } from "@/components/shared/client-page";
import { TechniciansView } from "@/components/technicians/technicians-view";

export const metadata: Metadata = { title: "Technicians" };

export default function TechniciansPage() {
  return (
    <ClientPage>
      <TechniciansView />
    </ClientPage>
  );
}

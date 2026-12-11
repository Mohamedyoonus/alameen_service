import type { Metadata } from "next";

import { ClientPage } from "@/components/shared/client-page";
import { TechnicianDetailView } from "@/components/technicians/technician-detail-view";

export const metadata: Metadata = { title: "Technician Details" };

export default function TechnicianDetailPage() {
  return (
    <ClientPage>
      <TechnicianDetailView />
    </ClientPage>
  );
}

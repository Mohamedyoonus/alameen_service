import type { Metadata } from "next";

import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Customer Details" };

export default function CustomerDetailPage() {
  return (
    <ClientPage>
      <CustomerDetailView />
    </ClientPage>
  );
}

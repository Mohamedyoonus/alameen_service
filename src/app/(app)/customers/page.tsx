import type { Metadata } from "next";

import { CustomersView } from "@/components/customers/customers-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <ClientPage>
      <CustomersView />
    </ClientPage>
  );
}

import type { Metadata } from "next";

import { EditJobView } from "@/components/service/edit-job-view";
import { ClientPage } from "@/components/shared/client-page";

export const metadata: Metadata = { title: "Edit Service Job" };

export default function EditServiceJobPage() {
  return (
    <ClientPage>
      <EditJobView />
    </ClientPage>
  );
}

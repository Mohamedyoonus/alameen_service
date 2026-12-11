"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ServiceJobForm } from "@/components/service/service-job-form";

export function NewServiceView() {
  return (
    <>
      <PageHeader description="Register a device for repair. A unique job number is generated automatically when you save." />
      <ServiceJobForm mode="create" />
    </>
  );
}

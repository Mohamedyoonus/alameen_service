"use client";

import { ArrowLeft, Lock, SearchX } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceJobForm } from "@/components/service/service-job-form";
import { Button } from "@/components/ui/button";
import { useJob } from "@/hooks/use-db";

export function EditJobView() {
  const { id } = useParams<{ id: string }>();
  const job = useJob(id);

  if (!job) {
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <EmptyState
          icon={SearchX}
          title="Service job not found"
          description="It may have been removed, or the link is incorrect."
          action={
            <Button asChild>
              <Link href="/service">Back to service jobs</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (job.status === "delivered") {
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <EmptyState
          icon={Lock}
          title={`${job.jobNumber} is closed`}
          description="Delivered jobs cannot be edited, so the service record stays accurate."
          action={
            <Button variant="outline" asChild>
              <Link href={`/service/${job.id}`}>
                <ArrowLeft /> Back to job details
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        description="Update the customer, device, complaint or assignment details for this job."
        actions={
          <Button variant="outline" asChild>
            <Link href={`/service/${job.id}`}>
              <ArrowLeft /> Back to details
            </Link>
          </Button>
        }
      />
      <ServiceJobForm key={job.id} mode="edit" job={job} />
    </>
  );
}

"use client";

import { useMemo } from "react";

import { ActivityFeed, type FeedEvent } from "@/components/service/activity-feed";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ServiceJob } from "@/types";

export function RecentActivity({ jobs }: { jobs: ServiceJob[] }) {
  const events = useMemo<FeedEvent[]>(
    () =>
      jobs
        .flatMap((job) => job.events.map((event) => ({ ...event, jobId: job.id, jobNumber: job.jobNumber })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 7),
    [jobs],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activities</CardTitle>
        <CardDescription>Latest updates across all service jobs</CardDescription>
      </CardHeader>
      <CardContent>
        <ActivityFeed events={events} showJob />
      </CardContent>
    </Card>
  );
}

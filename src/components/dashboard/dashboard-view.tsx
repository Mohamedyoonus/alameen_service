"use client";

import { format } from "date-fns";
import { FilePlus, Hourglass } from "lucide-react";
import Link from "next/link";

import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { MonthlySummary } from "@/components/dashboard/monthly-summary";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { RecentJobs } from "@/components/dashboard/recent-jobs";
import { StatusOverview } from "@/components/dashboard/status-overview";
import { WeeklyActivityChart } from "@/components/dashboard/weekly-activity-chart";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useJobRows } from "@/hooks/use-db";
import { useCurrentUser } from "@/hooks/use-session";
import { greeting } from "@/utils/date";

export function DashboardView() {
  const rows = useJobRows();
  const user = useCurrentUser();
  const now = new Date();
  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${firstName}`}
        description={`Here is what is happening at the service desk today, ${format(now, "EEEE, d MMMM yyyy")}.`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/pending-services">
                <Hourglass /> Pending services
              </Link>
            </Button>
            <Button asChild>
              <Link href="/service/new">
                <FilePlus /> New Service
              </Link>
            </Button>
          </>
        }
      />

      <DashboardStats rows={rows} />

      <div className="grid gap-6 lg:grid-cols-3">
        <WeeklyActivityChart jobs={rows} />
        <StatusOverview jobs={rows} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <RecentJobs rows={rows} />
        <RecentActivity jobs={rows} />
      </div>

      <MonthlySummary jobs={rows} />
    </>
  );
}

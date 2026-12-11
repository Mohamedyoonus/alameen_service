"use client";

import { format, subDays } from "date-fns";
import { ChevronDown, ClipboardList, Download, FileText, Timer, UserCog } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { StatusOverview } from "@/components/dashboard/status-overview";
import {
  buildPeriodTrend,
  jobsDeliveredIn,
  jobsReceivedIn,
  resolvePeriod,
  type ReportPeriod,
} from "@/components/reports/report-period";
import { ReportPeriodPicker } from "@/components/reports/report-period-picker";
import { ReportTrendChart } from "@/components/reports/report-trend-chart";
import { TechnicianPerformance } from "@/components/reports/technician-performance";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { exportJobsCsv } from "@/components/service/job-filters";
import { JobsTable } from "@/components/service/jobs-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useJobRows, useTechnicians } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { STATUS_CONFIG } from "@/lib/constants";
import { exportCsv } from "@/utils/csv";
import { averageOf, buildTechnicianPerformance, countByStatus, getTurnaroundDays } from "@/utils/metrics";

export function ReportsView() {
  const rows = useJobRows();
  const technicians = useTechnicians();
  const { pattern } = useDateFormat();

  const [period, setPeriod] = useState<ReportPeriod>(() => {
    const now = new Date();
    return {
      type: "weekly",
      day: format(now, "yyyy-MM-dd"),
      month: format(now, "yyyy-MM"),
      from: format(subDays(now, 29), "yyyy-MM-dd"),
      to: format(now, "yyyy-MM-dd"),
    };
  });

  const resolved = resolvePeriod(period);
  const { from, to } = resolved;
  const fromKey = from.getTime();
  const toKey = to.getTime();

  const report = useMemo(() => {
    const received = jobsReceivedIn(rows, from, to);
    const delivered = jobsDeliveredIn(rows, from, to);
    return {
      received,
      delivered,
      counts: countByStatus(received),
      averageTurnaround: averageOf(delivered.map(getTurnaroundDays)),
      trend: buildPeriodTrend(rows, period.type, from, to),
      performance: buildTechnicianPerformance(rows, technicians, from, to),
    };
    // `from`/`to` are recreated each render; their timestamps are the real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, technicians, fromKey, toKey, period.type]);

  const typeLabel = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", custom: "Custom" }[period.type];

  function exportJobs() {
    if (report.received.length === 0) {
      toast.info("No jobs were received in this period.");
      return;
    }
    exportJobsCsv(`service-report-jobs-${resolved.slug}`, report.received, pattern);
    toast.success(`Exported ${report.received.length} jobs`);
  }

  function exportTechnicians() {
    exportCsv(`technician-performance-${resolved.slug}`, report.performance, [
      { header: "Technician", value: (row) => row.technician.name },
      { header: "Status", value: (row) => row.technician.status },
      { header: "Assigned", value: (row) => row.assigned },
      { header: "Received", value: (row) => row.counts.received },
      { header: "In Progress", value: (row) => row.counts.in_progress },
      { header: "Ready for Delivery", value: (row) => row.counts.ready },
      { header: "Delivered", value: (row) => row.counts.delivered },
      { header: "Completion Rate (%)", value: (row) => row.completionRate },
      { header: "Avg Repair Days", value: (row) => row.averageRepairDays ?? "" },
    ]);
    toast.success("Exported technician performance");
  }

  function exportSummary() {
    const summary = [
      { metric: "Report period", value: `${typeLabel}: ${resolved.label}` },
      { metric: "Total received jobs", value: report.received.length },
      { metric: "Received (not started)", value: report.counts.received },
      { metric: "In progress", value: report.counts.in_progress },
      { metric: "Ready for delivery", value: report.counts.ready },
      { metric: "Delivered (of jobs received in period)", value: report.counts.delivered },
      { metric: "Devices delivered during period", value: report.delivered.length },
      { metric: "Average turnaround (days)", value: report.averageTurnaround ?? "" },
      ...report.trend.map((point) => ({
        metric: `Received / delivered — ${point.label}`,
        value: `${point.received} / ${point.delivered}`,
      })),
    ];
    exportCsv(`service-report-summary-${resolved.slug}`, summary, [
      { header: "Metric", value: (row) => row.metric },
      { header: "Value", value: (row) => row.value },
    ]);
    toast.success("Exported report summary");
  }

  return (
    <>
      <PageHeader
        description="Service volume, status and technician performance for any day, week, month or custom range."
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Download /> Export CSV <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="text-xs text-muted-foreground">{resolved.label}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={exportSummary}>
                <FileText /> Report summary
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={exportJobs}>
                <ClipboardList /> Service jobs in period
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={exportTechnicians}>
                <UserCog /> Technician performance
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <ReportPeriodPicker value={period} onChange={setPeriod} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total received jobs"
          value={report.received.length}
          icon={ClipboardList}
          hint={`${typeLabel} report · ${resolved.label}`}
          className="col-span-2 md:col-span-1"
        />
        <StatCard
          label="In-progress jobs"
          value={report.counts.in_progress}
          icon={STATUS_CONFIG.in_progress.icon}
          iconClassName={STATUS_CONFIG.in_progress.iconClassName}
          hint={`${report.counts.received} more still awaiting start`}
        />
        <StatCard
          label="Ready jobs"
          value={report.counts.ready}
          icon={STATUS_CONFIG.ready.icon}
          iconClassName={STATUS_CONFIG.ready.iconClassName}
          hint="Awaiting customer pickup"
        />
        <StatCard
          label="Delivered jobs"
          value={report.delivered.length}
          icon={STATUS_CONFIG.delivered.icon}
          iconClassName={STATUS_CONFIG.delivered.iconClassName}
          hint="Handed over during this period"
        />
        <StatCard
          label="Avg. turnaround"
          value={report.averageTurnaround !== null ? `${report.averageTurnaround} days` : "—"}
          icon={Timer}
          hint="Receipt to delivery"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ReportTrendChart data={report.trend} type={period.type} />
        <StatusOverview
          jobs={report.received}
          linkable={false}
          title="Status of received jobs"
          description="Where jobs received in this period stand now"
        />
      </div>

      <TechnicianPerformance data={report.performance} />

      <Card className="gap-0 pb-0">
        <CardHeader className="pb-4">
          <CardTitle>Jobs received in this period</CardTitle>
          <CardDescription>{resolved.label}</CardDescription>
        </CardHeader>
        <CardContent className="px-0 [&>div]:rounded-none [&>div]:border-t [&>div]:ring-0">
          <JobsTable
            key={resolved.slug}
            rows={report.received}
            columns={["jobNumber", "receivedAt", "customer", "brandModel", "technician", "status", "deliveredAt"]}
            actions="full"
            emptyState={
              <EmptyState
                icon={ClipboardList}
                title="No jobs in this period"
                description="Choose another day, week or month to see service activity."
              />
            }
          />
        </CardContent>
      </Card>
    </>
  );
}

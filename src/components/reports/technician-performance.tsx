"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { EntityAvatar } from "@/components/shared/entity-avatar";
import { SeriesLegend } from "@/components/shared/series-legend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/constants";
import type { TechnicianPerformance as Performance } from "@/utils/metrics";

const chartConfig = {
  received: { label: STATUS_CONFIG.received.label, color: STATUS_CONFIG.received.color },
  in_progress: { label: STATUS_CONFIG.in_progress.label, color: STATUS_CONFIG.in_progress.color },
  ready: { label: STATUS_CONFIG.ready.label, color: STATUS_CONFIG.ready.color },
  delivered: { label: STATUS_CONFIG.delivered.label, color: STATUS_CONFIG.delivered.color },
} satisfies ChartConfig;

export function TechnicianPerformance({ data }: { data: Performance[] }) {
  const withJobs = data.filter((row) => row.assigned > 0);
  const chartData = withJobs.map((row) => ({
    name: row.technician.name.split(" ")[0],
    fullName: row.technician.name,
    ...row.counts,
  }));

  return (
    <Card className="gap-0 pb-0">
      <CardHeader className="pb-4">
        <CardTitle>Technician performance</CardTitle>
        <CardDescription>Jobs received in this period, by technician and current status</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 px-0">
        {withJobs.length ? (
          <div className="space-y-3 px-4">
            <SeriesLegend items={STATUS_ORDER.map((status) => ({ label: STATUS_CONFIG[status].label, color: STATUS_CONFIG[status].color }))} />
            <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height: Math.max(160, withJobs.length * 40 + 40) }}>
              <BarChart data={chartData} layout="vertical" barCategoryGap="30%" margin={{ left: 4, right: 12 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={72} />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)" }}
                  content={<ChartTooltipContent labelKey="fullName" indicator="dot" />}
                />
                {STATUS_ORDER.map((status, index) => (
                  <Bar
                    key={status}
                    dataKey={status}
                    stackId="jobs"
                    fill={`var(--color-${status})`}
                    stroke="var(--card)"
                    strokeWidth={1}
                    radius={index === STATUS_ORDER.length - 1 ? [0, 4, 4, 0] : 0}
                    maxBarSize={20}
                  />
                ))}
              </BarChart>
            </ChartContainer>
          </div>
        ) : (
          <p className="px-4 pb-2 text-sm text-muted-foreground">No jobs were assigned to technicians in this period.</p>
        )}

        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 text-xs text-muted-foreground">Technician</TableHead>
              <TableHead className="px-4 text-right text-xs text-muted-foreground">Assigned</TableHead>
              <TableHead className="hidden px-4 text-right text-xs text-muted-foreground sm:table-cell">In progress</TableHead>
              <TableHead className="hidden px-4 text-right text-xs text-muted-foreground sm:table-cell">Ready</TableHead>
              <TableHead className="px-4 text-right text-xs text-muted-foreground">Delivered</TableHead>
              <TableHead className="hidden px-4 text-xs text-muted-foreground md:table-cell">Completion</TableHead>
              <TableHead className="hidden px-4 text-right text-xs text-muted-foreground lg:table-cell">Avg. repair</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.technician.id}>
                <TableCell className="px-4 py-3">
                  <Link href={`/technicians/${row.technician.id}`} className="flex items-center gap-2.5 hover:underline">
                    <EntityAvatar name={row.technician.name} className="size-7" muted={row.technician.status === "inactive"} />
                    <span className="font-medium">{row.technician.name}</span>
                    {row.technician.status === "inactive" ? (
                      <span className="text-xs text-muted-foreground">(inactive)</span>
                    ) : null}
                  </Link>
                </TableCell>
                <TableCell className="px-4 text-right font-medium tabular">{row.assigned}</TableCell>
                <TableCell className="hidden px-4 text-right tabular sm:table-cell">{row.counts.in_progress}</TableCell>
                <TableCell className="hidden px-4 text-right tabular sm:table-cell">{row.counts.ready}</TableCell>
                <TableCell className="px-4 text-right tabular">{row.counts.delivered}</TableCell>
                <TableCell className="hidden px-4 md:table-cell">
                  <div className="flex items-center gap-2">
                    <Progress value={row.completionRate} className="h-1.5 w-24" aria-label={`${row.completionRate}% complete`} />
                    <span className="w-9 text-xs text-muted-foreground tabular">{row.completionRate}%</span>
                  </div>
                </TableCell>
                <TableCell className="hidden px-4 text-right tabular lg:table-cell">
                  {row.averageRepairDays !== null ? `${row.averageRepairDays} d` : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

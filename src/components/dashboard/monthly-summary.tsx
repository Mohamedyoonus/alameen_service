"use client";

import { format, subMonths } from "date-fns";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { SeriesLegend } from "@/components/shared/series-legend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import type { ServiceJob } from "@/types";
import { buildMonthlySeries, summarizeMonth } from "@/utils/metrics";

const chartConfig = {
  received: { label: "Received", color: "var(--status-received)" },
  delivered: { label: "Delivered", color: "var(--status-delivered)" },
} satisfies ChartConfig;

function Delta({ current, previous }: { current: number; previous: number }) {
  const diff = current - previous;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
      <Icon className="size-3.5" aria-hidden />
      {diff === 0 ? "Same as" : `${diff > 0 ? "+" : ""}${diff} vs`} last month
    </span>
  );
}

export function MonthlySummary({ jobs }: { jobs: ServiceJob[] }) {
  const now = new Date();
  const data = buildMonthlySeries(jobs, 6, now);
  const current = summarizeMonth(jobs, now);
  const previous = summarizeMonth(jobs, subMonths(now, 1));

  const metrics = [
    { label: "Jobs received", value: current.received, previous: previous.received },
    { label: "Repairs completed", value: current.completed, previous: previous.completed },
    { label: "Devices delivered", value: current.delivered, previous: previous.delivered },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly service summary</CardTitle>
        <CardDescription>Received vs delivered over the last 6 months · {format(now, "MMMM yyyy")} at a glance</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <SeriesLegend
            items={[
              { label: "Received", color: "var(--status-received)" },
              { label: "Delivered", color: "var(--status-delivered)" },
            ]}
          />
          <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full">
            <LineChart data={data} margin={{ left: -12, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={36} />
              <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
              <Line
                dataKey="received"
                type="monotone"
                stroke="var(--color-received)"
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }}
                activeDot={{ r: 5 }}
              />
              <Line
                dataKey="delivered"
                type="monotone"
                stroke="var(--color-delivered)"
                strokeWidth={2}
                dot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        </div>

        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-lg border bg-muted/30 px-4 py-3">
              <p className="text-xs text-muted-foreground">{metric.label} this month</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="text-xl font-semibold">{metric.value}</p>
                <Delta current={metric.value} previous={metric.previous} />
              </div>
            </div>
          ))}
          <div className={cn("rounded-lg border bg-muted/30 px-4 py-3")}>
            <p className="text-xs text-muted-foreground">Average turnaround (delivered)</p>
            <p className="mt-1 text-xl font-semibold">
              {current.averageTurnaround !== null ? `${current.averageTurnaround} days` : "—"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

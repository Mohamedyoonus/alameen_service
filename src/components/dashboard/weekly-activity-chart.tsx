"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { SeriesLegend } from "@/components/shared/series-legend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { ServiceJob } from "@/types";
import { buildDailySeries, lastNDays } from "@/utils/metrics";

const chartConfig = {
  received: { label: "Received", color: "var(--status-received)" },
  delivered: { label: "Delivered", color: "var(--status-delivered)" },
} satisfies ChartConfig;

export function WeeklyActivityChart({ jobs }: { jobs: ServiceJob[] }) {
  const { from, to } = lastNDays(7);
  const data = buildDailySeries(jobs, from, to, "EEE d");
  const received = data.reduce((sum, point) => sum + point.received, 0);
  const delivered = data.reduce((sum, point) => sum + point.delivered, 0);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Weekly service activity</CardTitle>
        <CardDescription>Devices received and delivered over the last 7 days</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <SeriesLegend
          items={[
            { label: "Received", color: "var(--status-received)", value: received },
            { label: "Delivered", color: "var(--status-delivered)", value: delivered },
          ]}
        />
        <ChartContainer config={chartConfig} className="aspect-auto h-60 w-full">
          <BarChart data={data} barGap={2} barCategoryGap="28%" margin={{ left: -12, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={36} />
            <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent indicator="dot" />} />
            <Bar dataKey="received" fill="var(--color-received)" radius={[4, 4, 0, 0]} maxBarSize={18} />
            <Bar dataKey="delivered" fill="var(--color-delivered)" radius={[4, 4, 0, 0]} maxBarSize={18} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

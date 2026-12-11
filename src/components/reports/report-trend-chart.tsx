"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import type { PeriodType } from "@/components/reports/report-period";
import { SeriesLegend } from "@/components/shared/series-legend";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { TrendPoint } from "@/utils/metrics";

const chartConfig = {
  received: { label: "Received", color: "var(--status-received)" },
  delivered: { label: "Delivered", color: "var(--status-delivered)" },
} satisfies ChartConfig;

export function ReportTrendChart({ data, type }: { data: TrendPoint[]; type: PeriodType }) {
  const received = data.reduce((sum, point) => sum + point.received, 0);
  const delivered = data.reduce((sum, point) => sum + point.delivered, 0);
  const dense = data.length > 16;

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>{type === "daily" ? "Activity by hour" : "Service trend"}</CardTitle>
        <CardDescription>
          {type === "daily"
            ? "Devices received and delivered through the business day"
            : "Devices received and delivered across the selected period"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <SeriesLegend
          items={[
            { label: "Received", color: "var(--status-received)", value: received },
            { label: "Delivered", color: "var(--status-delivered)", value: delivered },
          ]}
        />
        <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
          <BarChart data={data} barGap={2} barCategoryGap={dense ? "18%" : "28%"} margin={{ left: -12, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={dense ? "preserveStartEnd" : 0}
              minTickGap={8}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={36} />
            <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent indicator="dot" />} />
            <Bar dataKey="received" fill="var(--color-received)" radius={[4, 4, 0, 0]} maxBarSize={dense ? 10 : 18} />
            <Bar dataKey="delivered" fill="var(--color-delivered)" radius={[4, 4, 0, 0]} maxBarSize={dense ? 10 : 18} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

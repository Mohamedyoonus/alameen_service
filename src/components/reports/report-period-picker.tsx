"use client";

import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { resolvePeriod, shiftPeriod, type PeriodType, type ReportPeriod } from "@/components/reports/report-period";

interface ReportPeriodPickerProps {
  value: ReportPeriod;
  onChange: (value: ReportPeriod) => void;
}

const TYPES: { value: PeriodType; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

/** One filter row that scopes every chart and table on the reports page. */
export function ReportPeriodPicker({ value, onChange }: ReportPeriodPickerProps) {
  const today = format(new Date(), "yyyy-MM-dd");
  const thisMonth = format(new Date(), "yyyy-MM");
  const resolved = resolvePeriod(value);
  const canGoForward = resolvePeriod(shiftPeriod(value, 1)).from <= new Date();

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10 lg:flex-row lg:items-center lg:justify-between">
      <Tabs value={value.type} onValueChange={(type) => onChange({ ...value, type: type as PeriodType })}>
        <TabsList>
          {TYPES.map((type) => (
            <TabsTrigger key={type.value} value={type.value} className="px-3">
              {type.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        {value.type === "custom" ? (
          <>
            <Label htmlFor="report-from" className="sr-only">From</Label>
            <Input
              id="report-from"
              type="date"
              value={value.from}
              max={value.to || today}
              onChange={(event) => onChange({ ...value, from: event.target.value })}
              className="w-auto"
            />
            <span className="text-sm text-muted-foreground">to</span>
            <Label htmlFor="report-to" className="sr-only">To</Label>
            <Input
              id="report-to"
              type="date"
              value={value.to}
              min={value.from || undefined}
              max={today}
              onChange={(event) => onChange({ ...value, to: event.target.value })}
              className="w-auto"
            />
          </>
        ) : (
          <>
            <Button variant="outline" size="icon" aria-label="Previous period" onClick={() => onChange(shiftPeriod(value, -1))}>
              <ChevronLeft />
            </Button>
            {value.type === "monthly" ? (
              <Input
                type="month"
                aria-label="Report month"
                value={value.month}
                max={thisMonth}
                onChange={(event) => event.target.value && onChange({ ...value, month: event.target.value })}
                className="w-auto"
              />
            ) : (
              <Input
                type="date"
                aria-label={value.type === "weekly" ? "Any day in the report week" : "Report date"}
                value={value.day}
                max={today}
                onChange={(event) => event.target.value && onChange({ ...value, day: event.target.value })}
                className="w-auto"
              />
            )}
            <Button
              variant="outline"
              size="icon"
              aria-label="Next period"
              disabled={!canGoForward}
              onClick={() => onChange(shiftPeriod(value, 1))}
            >
              <ChevronRight />
            </Button>
          </>
        )}
        <span className="text-sm font-medium lg:ml-2">{resolved.label}</span>
      </div>
    </div>
  );
}

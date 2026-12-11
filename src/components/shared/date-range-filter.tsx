"use client";

import { endOfMonth, format, startOfMonth, subDays, subMonths } from "date-fns";
import { CalendarDays, Check, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { fromDateInputValue } from "@/utils/date";

export interface DateRangeValue {
  /** `yyyy-MM-dd`, or empty for an open start. */
  from: string;
  /** `yyyy-MM-dd`, or empty for an open end. */
  to: string;
}

export const EMPTY_RANGE: DateRangeValue = { from: "", to: "" };

const iso = (date: Date) => format(date, "yyyy-MM-dd");

export function getRangePresets(now = new Date()) {
  return [
    { id: "today", label: "Today", range: { from: iso(now), to: iso(now) } },
    { id: "yesterday", label: "Yesterday", range: { from: iso(subDays(now, 1)), to: iso(subDays(now, 1)) } },
    { id: "7d", label: "Last 7 days", range: { from: iso(subDays(now, 6)), to: iso(now) } },
    { id: "30d", label: "Last 30 days", range: { from: iso(subDays(now, 29)), to: iso(now) } },
    { id: "month", label: "This month", range: { from: iso(startOfMonth(now)), to: iso(now) } },
    {
      id: "last-month",
      label: "Last month",
      range: { from: iso(startOfMonth(subMonths(now, 1))), to: iso(endOfMonth(subMonths(now, 1))) },
    },
  ];
}

export function rangeToDates(range: DateRangeValue): { from: Date | null; to: Date | null } {
  return { from: fromDateInputValue(range.from), to: fromDateInputValue(range.to) };
}

export function describeRange(range: DateRangeValue, emptyLabel = "All dates"): string {
  if (!range.from && !range.to) return emptyLabel;
  const preset = getRangePresets().find(
    (item) => item.range.from === range.from && item.range.to === range.to,
  );
  if (preset) return preset.label;
  const { from, to } = rangeToDates(range);
  if (from && to) {
    const sameYear = from.getFullYear() === to.getFullYear();
    return `${format(from, sameYear ? "dd MMM" : "dd MMM yyyy")} – ${format(to, "dd MMM yyyy")}`;
  }
  if (from) return `From ${format(from, "dd MMM yyyy")}`;
  if (to) return `Until ${format(to, "dd MMM yyyy")}`;
  return emptyLabel;
}

interface DateRangeFilterProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  label?: string;
  emptyLabel?: string;
  className?: string;
}

export function DateRangeFilter({
  value,
  onChange,
  label = "Date",
  emptyLabel = "All dates",
  className,
}: DateRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const presets = getRangePresets();
  const active = Boolean(value.from || value.to);
  const invalid = Boolean(value.from && value.to && value.from > value.to);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={cn("justify-start bg-card font-normal", className)}>
          <CalendarDays className="text-muted-foreground" />
          <span className="text-muted-foreground">{label}:</span>
          <span className={cn("truncate", active && "font-medium")}>{describeRange(value, emptyLabel)}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-0">
        <div className="p-1">
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
            onClick={() => {
              onChange(EMPTY_RANGE);
              setOpen(false);
            }}
          >
            {emptyLabel}
            {!active ? <Check className="size-4 text-primary" strokeWidth={2.5} /> : null}
          </button>
          {presets.map((preset) => {
            const selected = preset.range.from === value.from && preset.range.to === value.to;
            return (
              <button
                key={preset.id}
                type="button"
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                onClick={() => {
                  onChange(preset.range);
                  setOpen(false);
                }}
              >
                {preset.label}
                {selected ? <Check className="size-4 text-primary" strokeWidth={2.5} /> : null}
              </button>
            );
          })}
        </div>
        <Separator />
        <div className="space-y-3 p-3">
          <p className="text-xs font-medium text-muted-foreground">Custom range</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="range-from" className="text-xs">From</Label>
              <Input
                id="range-from"
                type="date"
                value={value.from}
                max={value.to || undefined}
                onChange={(event) => onChange({ ...value, from: event.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="range-to" className="text-xs">To</Label>
              <Input
                id="range-to"
                type="date"
                value={value.to}
                min={value.from || undefined}
                onChange={(event) => onChange({ ...value, to: event.target.value })}
              />
            </div>
          </div>
          {invalid ? <p className="text-xs text-destructive">The start date is after the end date.</p> : null}
          {active ? (
            <Button variant="ghost" size="sm" className="w-full" onClick={() => onChange(EMPTY_RANGE)}>
              <X /> Clear dates
            </Button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

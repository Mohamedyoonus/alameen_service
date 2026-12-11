import { cn } from "@/lib/utils";

export interface LegendItem {
  label: string;
  color: string;
  value?: string | number;
}

/** Compact HTML legend for charts (identity is never conveyed by color alone). */
export function SeriesLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-[3px]" style={{ backgroundColor: item.color }} />
          <span>{item.label}</span>
          {item.value !== undefined ? <span className="font-medium text-foreground tabular">{item.value}</span> : null}
        </li>
      ))}
    </ul>
  );
}

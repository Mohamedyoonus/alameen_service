import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface DetailItemProps {
  label: string;
  value?: ReactNode;
  icon?: LucideIcon;
  className?: string;
  /** Shown when `value` is empty. */
  placeholder?: string;
}

/** Label/value pair used on detail screens. */
export function DetailItem({ label, value, icon: Icon, className, placeholder = "Not provided" }: DetailItemProps) {
  const empty = value === undefined || value === null || value === "";
  return (
    <div className={cn("flex min-w-0 gap-3", className)}>
      {Icon ? (
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-3.5" aria-hidden />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className={cn("mt-0.5 text-sm break-words", empty ? "text-muted-foreground italic" : "font-medium")}>
          {empty ? placeholder : value}
        </dd>
      </div>
    </div>
  );
}

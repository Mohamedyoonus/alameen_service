import { STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ServiceStatus } from "@/types";

interface StatusBadgeProps {
  status: ServiceStatus;
  className?: string;
  /** Use the short label ("Ready") in dense layouts. */
  short?: boolean;
}

export function StatusBadge({ status, className, short = false }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        config.badgeClassName,
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dotClassName)} />
      {short ? config.shortLabel : config.label}
    </span>
  );
}

export function StatusDot({ status, className }: { status: ServiceStatus; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2 shrink-0 rounded-full", STATUS_CONFIG[status].dotClassName, className)}
    />
  );
}

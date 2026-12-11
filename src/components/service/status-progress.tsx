import { Check } from "lucide-react";

import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ServiceJob } from "@/types";
import { formatDateTime } from "@/utils/date";
import { getStatusTimestamp } from "@/utils/metrics";

/** Horizontal (vertical on mobile) stepper showing where the job is in the workflow. */
export function StatusProgress({ job, dateFormat }: { job: ServiceJob; dateFormat?: string }) {
  const currentIndex = STATUS_ORDER.indexOf(job.status);

  return (
    <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0" aria-label="Service status progression">
      {STATUS_ORDER.map((status, index) => {
        const config = STATUS_CONFIG[status];
        const done = index < currentIndex || (index === currentIndex && status === "delivered");
        const current = index === currentIndex && status !== "delivered";
        const reached = index <= currentIndex;
        const timestamp = reached ? getStatusTimestamp(job, status) : null;

        return (
          <li key={status} className="relative flex gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center">
            {index < STATUS_ORDER.length - 1 ? (
              <>
                {/* connector: vertical on mobile, horizontal from sm */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-9 left-[17px] h-[calc(100%-1.25rem)] w-0.5 sm:top-[17px] sm:left-[calc(50%+22px)] sm:h-0.5 sm:w-[calc(100%-44px)]",
                    index < currentIndex ? "bg-primary" : "bg-border",
                  )}
                />
              </>
            ) : null}
            <span
              className={cn(
                "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 bg-card transition-colors",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary text-primary ring-4 ring-primary/15",
                !reached && "border-border text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" strokeWidth={3} /> : <config.icon className="size-4" />}
            </span>
            <div className="min-w-0 pb-1 sm:px-2">
              <p className={cn("text-sm font-medium", !reached && "text-muted-foreground")}>
                {config.label}
                {current ? <span className="ml-1.5 text-xs font-normal text-primary">Current</span> : null}
              </p>
              <p className="text-xs text-muted-foreground">
                {timestamp ? formatDateTime(timestamp, dateFormat) : reached ? "—" : "Pending"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  /** Classes for the icon tile, e.g. a status tint. */
  iconClassName?: string;
  hint?: ReactNode;
  href?: string;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, iconClassName, hint, href, className }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
            iconClassName,
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );

  const base = cn(
    "flex flex-col gap-2 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10",
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          base,
          "transition-shadow outline-none hover:shadow-md hover:ring-foreground/15 focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        {content}
      </Link>
    );
  }
  return <div className={base}>{content}</div>;
}

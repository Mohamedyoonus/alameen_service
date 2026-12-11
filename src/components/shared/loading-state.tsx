import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="ml-auto h-8 w-28" />
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex items-center gap-6 px-4 py-3.5">
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton
                key={column}
                className={cn("h-4", column === 0 ? "w-24" : column === columns - 1 ? "ml-auto w-16" : "w-full max-w-40")}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-8 rounded-lg" />
          </div>
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/** Generic page placeholder used while a screen loads in the browser. */
export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-8 w-32" />
      </div>
      <StatCardsSkeleton />
      <TableSkeleton />
    </div>
  );
}

export function FullPageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner className="size-6 text-primary" />
      <span>{label}</span>
    </div>
  );
}

/** Mirrors the dashboard shell (sidebar + header) for the first paint. */
export function AppShellSkeleton() {
  return (
    <div className="flex min-h-svh w-full bg-background" aria-busy="true" aria-label="Loading application">
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 md:flex">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-9 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="space-y-2.5">
          {Array.from({ length: 9 }, (_, index) => (
            <Skeleton key={index} className="h-7 w-full" />
          ))}
        </div>
        <Skeleton className="mt-auto h-11 w-full" />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b bg-card px-4 md:px-6">
          <Skeleton className="size-7" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="ml-auto hidden h-8 w-64 md:block" />
          <Skeleton className="size-8 rounded-full" />
        </header>
        <main className="flex-1 p-4 md:p-6">
          <PageSkeleton />
        </main>
      </div>
    </div>
  );
}

"use client";

import { RotateCcw, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-xl bg-card ring-1 ring-foreground/10">
      <EmptyState
        icon={TriangleExclamationPoint}
        title="Something went wrong"
        description={error.message || "An unexpected error occurred while loading this screen."}
        action={
          <div className="flex gap-2">
            <Button onClick={reset}>
              <RotateCcw /> Try again
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}

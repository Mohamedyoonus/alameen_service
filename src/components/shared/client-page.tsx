import { Suspense, type ReactNode } from "react";

import { BrowserOnly } from "@/components/shared/browser-only";
import { PageSkeleton } from "@/components/shared/loading-state";

/**
 * Wraps a data-driven screen so it renders in the browser only, with a
 * skeleton as the prerendered fallback. Used by every page in the app.
 */
export function ClientPage({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback ?? <PageSkeleton />}>
      <BrowserOnly>{children}</BrowserOnly>
    </Suspense>
  );
}

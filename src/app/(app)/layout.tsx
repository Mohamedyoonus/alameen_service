import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { BrowserOnly } from "@/components/shared/browser-only";
import { AppShellSkeleton } from "@/components/shared/loading-state";

/**
 * Authenticated area. Data lives in the browser (localStorage), so the shell
 * renders client-side; the skeleton is the prerendered first paint.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <BrowserOnly>
        <AppShell>{children}</AppShell>
      </BrowserOnly>
    </Suspense>
  );
}

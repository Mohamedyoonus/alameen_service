import { Suspense, type ReactNode } from "react";

import { PrintShell } from "@/components/layout/print-shell";
import { BrowserOnly } from "@/components/shared/browser-only";
import { FullPageLoader } from "@/components/shared/loading-state";

export default function PrintLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<FullPageLoader label="Preparing job card…" />}>
      <BrowserOnly>
        <PrintShell>{children}</PrintShell>
      </BrowserOnly>
    </Suspense>
  );
}

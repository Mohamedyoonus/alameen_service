"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { FullPageLoader } from "@/components/shared/loading-state";
import { useSession } from "@/hooks/use-session";

/** Minimal authenticated frame for printable pages (no sidebar or header). */
export function PrintShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [session, router, pathname]);

  if (!session) return <FullPageLoader label="Redirecting to sign in…" />;
  return <div className="min-h-svh bg-muted/60 print:min-h-0 print:bg-white">{children}</div>;
}

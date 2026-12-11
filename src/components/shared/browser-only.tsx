"use client";

import { use, type ReactNode } from "react";
import { browser } from "react-dom";

/**
 * Renders its children only in the browser. On the server it suspends to the
 * nearest <Suspense> boundary, whose fallback becomes the prerendered HTML.
 *
 * The app keeps all data in localStorage, so every data-driven screen is
 * wrapped in this boundary (see `ClientPage`).
 */
export function BrowserOnly({ children }: { children: ReactNode }) {
  use(browser("Screen reads mock data from browser storage."));
  return <>{children}</>;
}

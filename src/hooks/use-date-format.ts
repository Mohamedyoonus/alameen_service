"use client";

import { useMemo } from "react";

import { useDb } from "@/hooks/use-db";
import { formatDate, formatDateTime } from "@/utils/date";

/** Date formatters that follow the user's date-format preference. */
export function useDateFormat() {
  const pattern = useDb((db) => db.settings.preferences.dateFormat);
  return useMemo(
    () => ({
      pattern,
      date: (value: string | Date) => formatDate(value, pattern),
      dateTime: (value: string | Date) => formatDateTime(value, pattern),
    }),
    [pattern],
  );
}

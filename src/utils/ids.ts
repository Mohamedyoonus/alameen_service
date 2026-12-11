const pad = (value: number, length: number) => String(value).padStart(length, "0");

export function formatCustomerId(sequence: number): string {
  return `CUS-${pad(sequence, 4)}`;
}

export function formatTechnicianId(sequence: number): string {
  return `TEC-${pad(sequence, 3)}`;
}

export function sanitizePrefix(prefix: string): string {
  const cleaned = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned || "JOB";
}

/**
 * Job numbers look like `SC-2026-0031` (with year) or `SC-00031` (without).
 * The sequence comes from a global counter, so numbers never repeat even if
 * the prefix or year format changes.
 */
export function formatJobNumber(
  prefix: string,
  includeYear: boolean,
  year: number,
  sequence: number,
): string {
  const safePrefix = sanitizePrefix(prefix);
  return includeYear
    ? `${safePrefix}-${year}-${pad(sequence, 4)}`
    : `${safePrefix}-${pad(sequence, 5)}`;
}

/** Short random id for notes, events and other nested records. */
export function uid(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

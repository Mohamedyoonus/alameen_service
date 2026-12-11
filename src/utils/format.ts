export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function matchesQuery(query: string, ...fields: (string | null | undefined)[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  // Phone-like queries ("9847021455") also match formatted numbers ("98470 21455").
  const isPhoneQuery = /^[\d\s+()-]+$/.test(q);
  const qDigits = q.replace(/\D/g, "");
  return fields.some((field) => {
    if (!field) return false;
    const value = field.toLowerCase();
    if (value.includes(q)) return true;
    return isPhoneQuery && qDigits.length >= 3 && value.replace(/\D/g, "").includes(qDigits);
  });
}

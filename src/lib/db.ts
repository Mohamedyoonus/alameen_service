import { DB_VERSION, createSeedDatabase } from "@/data/seed";
import { DEFAULT_SETTINGS } from "@/data/defaults";
import type { Database } from "@/types";

/**
 * A tiny localStorage-backed store that stands in for the backend database.
 *
 * - Reads are synchronous and reactive (see `useDb` in `src/hooks/use-db.ts`).
 * - Writes go through the async services in `src/services`, which is the
 *   layer to replace with HTTP calls when the NestJS API is ready.
 */

const STORAGE_KEY = "scm:db";

let state: Database | null = null;
const listeners = new Set<() => void>();

/** Stable empty snapshot used only if something renders on the server. */
export const EMPTY_DB: Database = {
  version: DB_VERSION,
  customers: [],
  technicians: [],
  jobs: [],
  users: [],
  settings: DEFAULT_SETTINGS,
  counters: { customer: 0, technician: 0, job: 0 },
};

function isDatabase(value: unknown): value is Database {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Database>;
  return (
    candidate.version === DB_VERSION &&
    Array.isArray(candidate.customers) &&
    Array.isArray(candidate.technicians) &&
    Array.isArray(candidate.jobs) &&
    Array.isArray(candidate.users) &&
    typeof candidate.settings === "object" &&
    typeof candidate.counters === "object"
  );
}

function readFromStorage(): Database | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isDatabase(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeToStorage(db: Database): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      throw new Error("Browser storage is full. Remove the business logo or reset demo data.");
    }
    throw error;
  }
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function getDb(): Database {
  if (typeof window === "undefined") return EMPTY_DB;
  if (!state) {
    state = readFromStorage();
    if (!state) {
      state = createSeedDatabase(new Date());
      try {
        writeToStorage(state);
      } catch {
        // Storage unavailable (private mode): keep working in memory.
      }
    }
  }
  return state;
}

/** Apply an immutable update and persist it. Throws if storage fails. */
export function updateDb(recipe: (db: Database) => Database): Database {
  const next = recipe(getDb());
  writeToStorage(next);
  state = next;
  emit();
  return next;
}

export function resetDb(): void {
  const fresh = createSeedDatabase(new Date());
  writeToStorage(fresh);
  state = fresh;
  emit();
}

function handleStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY) return;
  state = readFromStorage() ?? state;
  emit();
}

export function subscribeDb(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

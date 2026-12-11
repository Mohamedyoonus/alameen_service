import type { Session } from "@/types";

/**
 * Mock session storage. "Remember me" keeps the session in localStorage;
 * otherwise it lives in sessionStorage and ends with the browser tab.
 * A real implementation would use an httpOnly cookie issued by the API.
 */

const SESSION_KEY = "scm:session";
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

function readRaw(): string | null {
  try {
    return (
      window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY)
    );
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = readRaw();
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  try {
    cachedSession = raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    cachedSession = null;
  }
  return cachedSession;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function saveSession(session: Session): void {
  const raw = JSON.stringify(session);
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  (session.remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, raw);
  emit();
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  emit();
}

function handleStorage(event: StorageEvent): void {
  if (event.key === SESSION_KEY || event.key === null) emit();
}

export function subscribeSession(listener: () => void): () => void {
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

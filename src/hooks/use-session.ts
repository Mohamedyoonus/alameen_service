"use client";

import { useSyncExternalStore } from "react";

import { useDb } from "@/hooks/use-db";
import { getSession, subscribeSession } from "@/lib/session";
import type { Session, UserProfile } from "@/types";

export function useSession(): Session | null {
  return useSyncExternalStore(subscribeSession, getSession, () => null);
}

/** Profile of the signed-in user (from the mock user table). */
export function useCurrentUser(): UserProfile | null {
  const session = useSession();
  const account = useDb((db) =>
    session ? db.users.find((user) => user.id === session.userId) : undefined,
  );
  if (!session) return null;
  if (!account) {
    return {
      id: session.userId,
      username: session.username,
      name: session.name,
      email: session.email,
      phone: "",
      role: session.role,
    };
  }
  return {
    id: account.id,
    username: account.username,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: account.role,
  };
}

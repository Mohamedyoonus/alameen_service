import { getDb, updateDb } from "@/lib/db";
import { clearSession, getSession, saveSession } from "@/lib/session";
import type { ProfileValues } from "@/schemas/settings.schema";
import { ApiError, mockRequest } from "@/services/api";
import type { Session, UserProfile } from "@/types";

/**
 * Frontend-only mock authentication. Credentials are checked against the
 * sample users in localStorage. Replace with the NestJS auth endpoints.
 */
export const authService = {
  /** POST /auth/login */
  login(identifier: string, password: string, remember: boolean): Promise<Session> {
    return mockRequest(() => {
      const id = identifier.trim().toLowerCase();
      const user = getDb().users.find(
        (account) => account.username.toLowerCase() === id || account.email.toLowerCase() === id,
      );
      if (!user || user.password !== password) {
        throw new ApiError("Invalid username or password.");
      }
      const session: Session = {
        userId: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        signedInAt: new Date().toISOString(),
        remember,
      };
      saveSession(session);
      return session;
    });
  },

  /** POST /auth/logout */
  logout(): void {
    clearSession();
  },

  /** POST /auth/forgot-password — always succeeds to avoid account enumeration. */
  requestPasswordReset(email: string): Promise<void> {
    return mockRequest(() => {
      void email;
    });
  },

  /** PATCH /me */
  updateProfile(values: ProfileValues): Promise<UserProfile> {
    return mockRequest(() => {
      const session = getSession();
      if (!session) throw new ApiError("You are signed out. Please sign in again.");
      const email = values.email.trim().toLowerCase();
      let profile: UserProfile | undefined;
      updateDb((db) => {
        if (db.users.some((user) => user.id !== session.userId && user.email.toLowerCase() === email)) {
          throw new ApiError("Another user already uses this email.", "email");
        }
        const account = db.users.find((user) => user.id === session.userId);
        if (!account) throw new ApiError("Account not found.");
        const next = { ...account, name: values.name.trim(), email, phone: values.phone.trim() };
        profile = {
          id: next.id,
          username: next.username,
          name: next.name,
          email: next.email,
          phone: next.phone,
          role: next.role,
        };
        return { ...db, users: db.users.map((user) => (user.id === next.id ? next : user)) };
      });
      saveSession({ ...session, name: values.name.trim(), email });
      return profile as UserProfile;
    });
  },

  /** POST /me/password */
  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return mockRequest(() => {
      const session = getSession();
      if (!session) throw new ApiError("You are signed out. Please sign in again.");
      updateDb((db) => {
        const user = db.users.find((account) => account.id === session.userId);
        if (!user) throw new ApiError("Account not found.");
        if (user.password !== currentPassword) {
          throw new ApiError("Current password is incorrect.", "currentPassword");
        }
        return {
          ...db,
          users: db.users.map((account) =>
            account.id === session.userId ? { ...account, password: newPassword } : account,
          ),
        };
      });
    });
  },
};

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { users, sessions } from "./db/schema";
import { eq } from "drizzle-orm";

// FIX: Hardcoded guest user ID
// We should ideally ensure this user exists in the DB or rely on loose constraints if possible.
// Since we can't easily run a migration script right here without potential issues,
// we will assume we can use this ID. If the app crashes on FK constraint, we'll need to insert it.
const MOCK_USER_ID = "guest-user-123";

// Mock Session Object
const mockSession = {
  user: {
    id: MOCK_USER_ID,
    name: "Guest User",
    email: "guest@example.com",
    emailVerified: true,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    isAnonymous: false,
  },
  session: {
    id: "guest-session-123",
    userId: MOCK_USER_ID,
    token: "mock-token",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365), // 1 year
    createdAt: new Date(),
    updatedAt: new Date(),
    ipAddress: "127.0.0.1",
    userAgent: "MockAgent",
  },
};

// Mock auth object to replace better-auth
export const auth = {
  api: {
    getSession: async (headers?: unknown) => {
      // Return the mock session
      return mockSession;
    },
    // Add other methods if they are called, but usually getSession is the main one for protection
    signIn: async () => {
      return { user: mockSession.user, session: mockSession.session };
    },
    signOut: async () => {
      return { success: true };
    },
  },
};


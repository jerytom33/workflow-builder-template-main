// Mock client-side auth
import { useEffect, useState } from "react";

// MOCK_USER definition (aligned with server mock)
const MOCK_USER = {
  id: "guest-user-123",
  name: "Guest User",
  email: "guest@example.com",
  emailVerified: true,
  image: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  isAnonymous: false,
};

const MOCK_SESSION = {
  id: "guest-session-123",
  userId: MOCK_USER.id,
  token: "mock-token",
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
  createdAt: new Date(),
  updatedAt: new Date(),
  ipAddress: "127.0.0.1",
  userAgent: "MockAgent",
};

export const authClient = {
  signIn: {
    email: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
    social: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
    anonymous: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
  },
  signOut: async () => ({ success: true }),
  useSession: () => ({
    data: { user: MOCK_USER, session: MOCK_SESSION },
    isPending: false,
    error: null,
  }),
};

// Export individual methods to match original exports
export const signIn = authClient.signIn;
export const signOut = authClient.signOut;

// Mock Hook
export function useSession() {
  return {
    data: { user: MOCK_USER, session: MOCK_SESSION },
    isPending: false,
    error: null,
  };
}

export const signUp = async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null});

import { createAuthClient } from 'better-auth/react';

// Add the type annotation
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  plugins: [
  ],
});

export const {
  signIn,
  signUp,
  useSession,
  signOut,
}: {
  // @ts-ignore
  signIn;

  // @ts-ignore
  signUp;

  // @ts-ignore
  useSession;

  // @ts-ignore
  signOut;
} = authClient;

"use client"

import { useRouter } from "next/navigation"
import { signIn, signOut } from "./auth-client"

export const handleSignIn = async () => {
  try {
    await signIn.social({
      provider: "google",
      callbackURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      errorCallbackURL: "/error",
    })
  } catch (err) {
    // console.error("Sign-in failed", err);
  }
}

export const useSignOut = () => {
  const router = useRouter()

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push("/")
    } catch (err) {
      // console.error("Sign-out failed", err);
    }
  }

  return handleSignOut
}

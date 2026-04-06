"use client"

import { useSession, signOut } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import SingInGoogle from "./sign-in-google"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"

export default function UserProfile() {
  const { data: session, isPending } = useSession()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [open, setOpen] = useState(false)

  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    try {
      await signOut()
    } catch (error) {
      console.error("Sign out error:", error)
    } finally {
      setIsSigningOut(false)
    }
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    window.addEventListener("click", handleClickOutside)
    return () => window.removeEventListener("click", handleClickOutside)
  }, [])

  if (isPending) {
    return <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200" />
  }

  if (!session) {
    return <SingInGoogle />
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Trigger */}
      {session.user?.image && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setOpen((prev) => !prev)
          }}
          className="relative h-10 w-10"
        >
          <Image
            src={session.user.image}
            alt={session.user.name || "User"}
            fill
            className="rounded-full object-cover"
          />
        </button>
      )}

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 animate-in rounded-xl border bg-white p-3 shadow-lg zoom-in-95 fade-in">
          {/* User Info */}
          <div className="mb-2 border-b pb-2">
            <p className="text-sm font-medium text-slate-900">
              {session.user?.name || "User"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {session.user?.email}
            </p>
          </div>

          {/* Logout */}
          <Button
            onClick={handleSignOut}
            disabled={isSigningOut}
            variant="destructive"
            size="sm"
            className="w-full justify-start gap-2 text-xs"
          >
            <LogOut size={16} />
            {isSigningOut ? "Signing out..." : "Logout"}
          </Button>
        </div>
      )}
    </div>
  )
}

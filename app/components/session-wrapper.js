"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function SessionWrapper({ children, requireAuth = true }) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (requireAuth && status === "unauthenticated") {
      router.push("/login")
    }

    if (!requireAuth && status === "authenticated") {
      router.push("/")
    }
  }, [status, router, requireAuth])

  if (status === "loading") {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    )
  }

  if (requireAuth && !session) return null
  if (!requireAuth && session) return null

  return children
}


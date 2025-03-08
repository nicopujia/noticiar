"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { signOut } from "next-auth/react"

export default function Profile() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="min-h-screen w-full bg-black text-white pt-20 px-4">
      <div className="max-w-md mx-auto bg-zinc-900 rounded-lg shadow-lg overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 mb-4">
              {session.user.image ? (
                <Image
                  src={session.user.image || "/placeholder.svg"}
                  alt={session.user.name || "Profile picture"}
                  fill
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-zinc-700 flex items-center justify-center">
                  <span className="text-3xl">{session.user.name?.charAt(0) || "U"}</span>
                </div>
              )}
            </div>

            <h1 className="text-2xl font-bold">{session.user.name || "User"}</h1>
            <p className="text-gray-400 mb-6">{session.user.email}</p>

            <div className="w-full space-y-4 mb-6">
              <div className="bg-zinc-800 p-4 rounded-lg">
                <h3 className="text-sm text-gray-400 mb-1">Full Name</h3>
                <p>{session.user.name || "Not available"}</p>
              </div>

              <div className="bg-zinc-800 p-4 rounded-lg">
                <h3 className="text-sm text-gray-400 mb-1">Email</h3>
                <p>{session.user.email}</p>
              </div>

              <div className="bg-zinc-800 p-4 rounded-lg">
                <h3 className="text-sm text-gray-400 mb-1">User ID</h3>
                <p className="truncate">{session.user.id || "Not available"}</p>
              </div>
            </div>

            <Button onClick={() => signOut({ callbackUrl: "/login" })} variant="destructive" className="w-full">
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}


"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "../components/ui/botton"
import { signIn } from "next-auth/react"

export default function Header() {
  const { data: session, status } = useSession()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-900 shadow-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          TikTok Clone
        </Link>

        <div>
          {status === "authenticated" && session ? (
            <Link href="/profile">
              <div className="relative w-10 h-10 rounded-full overflow-hidden">
                {session.user.image ? (
                  <Image
                    src={session.user.image || "/placeholder.svg"}
                    alt={session.user.name || "Profile"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 bg-zinc-700 flex items-center justify-center rounded-full">
                    <span>{session.user.name?.charAt(0) || "U"}</span>
                  </div>
                )}
              </div>
            </Link>
          ) : status === "unauthenticated" ? (
            <Button onClick={() => signIn("google")} variant="outline" size="sm">
              Sign In
            </Button>
          ) : (
            <div className="w-10 h-10 rounded-full bg-zinc-800 animate-pulse"></div>
          )}
        </div>
      </div>
    </header>
  )
}


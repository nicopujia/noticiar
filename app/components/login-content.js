//no use

"use client"

import { signIn } from "next-auth/react"
import { Button } from "../components/ui/botton"

export default function LoginContent() {
  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/" })
  }

  return (
    <div className="h-screen w-full bg-black text-white flex flex-col items-center justify-center">
      <div className="max-w-md w-full p-6 bg-zinc-900 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-8">Welcome</h1>
        <p className="text-center mb-8 text-gray-400">Sign in with your Google account to continue</p>
        <Button
          onClick={handleGoogleSignIn}
          className="w-full bg-white text-black hover:bg-gray-200 flex items-center justify-center gap-2 py-6"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z"></path>
          </svg>
          Sign in with Google
        </Button>
      </div>
    </div>
  )
}


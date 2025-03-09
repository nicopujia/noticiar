// components/PreferenceGuard.js
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

const PreferenceGuard = ({ children }) => {
  const router = useRouter()

  useEffect(() => {
    const preferences = JSON.parse(localStorage.getItem("preferences"))
    if (!preferences || preferences.length === 0) {
      router.push("/preferences")
    }
  }, [router])

  return <>{children}</>
}

export default PreferenceGuard

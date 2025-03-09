import TikTokFeed from "@/app/components/tiktok-feed"
import { posts } from "./lib/data"
import SessionWrapper from "@/app/components/session-wrapper"
import PreferenceGuard from "@/app/components/PreferenceGuard"


export default function Home() {
  return (
    // <SessionWrapper requireAuth={true}>    

    <PreferenceGuard>
      <main className="h-screen w-full bg-black text-white overflow-hidden pt-14">
        <TikTokFeed posts={posts} />
      </main>
    </PreferenceGuard>
    // </SessionWrapper>
  )
}


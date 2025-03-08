import TikTokFeed from "@/app/components/tiktok-feed"
import { posts } from "./lib/data"
import SessionWrapper from "@/app/components/session-wrapper"

export default function Home() {
  return (
    // <SessionWrapper requireAuth={true}>
      <main className="h-screen w-full bg-black text-white overflow-hidden pt-14">
        <TikTokFeed posts={posts} />
      </main>
    // </SessionWrapper>
  )
}


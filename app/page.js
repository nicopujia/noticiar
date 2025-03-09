import PreferenceGuard from "@/app/components/PreferenceGuard"
import TikTokFeed from "@/app/components/tiktok-feed"
import RequireGarpo from "./components/require-garpo"
import { posts } from "./lib/data"


export default function Home() {
  return (
    // <SessionWrapper requireAuth={true}>    
    <RequireGarpo>
        <PreferenceGuard>
          <main className="h-screen w-full bg-black text-white overflow-hidden pt-0">
            <TikTokFeed posts={posts} />
          </main>
        </PreferenceGuard>
    </RequireGarpo>
    // </SessionWrapper>
  )
}


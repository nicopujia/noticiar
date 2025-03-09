import SessionWrapper from "@/app/components/session-wrapper"
import ProfileContent from "@/app/components/profile-content"
import PreferenceGuard from "@/app/components/PreferenceGuard"

export default function Profile() {
  return (
    // <SessionWrapper requireAuth={true}>
    <PreferenceGuard>
      <ProfileContent />
      </PreferenceGuard>

    // </SessionWrapper>
  )
}


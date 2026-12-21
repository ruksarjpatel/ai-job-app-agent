import { Suspense } from "react"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import ProfilePageClient from "@/components/dashboard/profile-client"

async function ProfilePageLoader() {
  await connection()
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  let profile = null
  if (userId) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
    profile = data
  }

  return <ProfilePageClient initialProfile={profile || {}} />
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-stone-500">Loading profile...</div>}>
      <ProfilePageLoader />
    </Suspense>
  )
}


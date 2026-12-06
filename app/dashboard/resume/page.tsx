import { Suspense } from "react"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import ResumePageClient from "@/components/dashboard/resume-client"

async function ResumePageLoader() {
  await connection()
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  let resumes = []
  if (userId) {
    const { data } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
    resumes = data || []
  }

  return <ResumePageClient initialResumes={resumes} />
}

export default function ResumePage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-stone-500">Loading resumes...</div>}>
      <ResumePageLoader />
    </Suspense>
  )
}


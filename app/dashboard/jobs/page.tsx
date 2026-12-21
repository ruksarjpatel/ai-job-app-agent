import * as React from "react"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { JobsClientPage } from "@/components/dashboard/jobs/jobs-client-page"
import { Skeleton } from "@/components/ui/skeleton"

export default function JobsPage() {
  return (
    <React.Suspense fallback={<JobsLoadingSkeleton />}>
      <JobsDataFetcher />
    </React.Suspense>
  )
}

async function JobsDataFetcher() {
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
      .single()
    profile = data
  }

  return <JobsClientPage profile={profile} />
}

function JobsLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
        <div>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
import { Suspense } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { connection } from "next/server"

import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OnboardingDialog } from "@/components/dashboard/onboarding-dialog"

function DashboardLayoutFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-stone-100 text-stone-500 dark:bg-stone-900 dark:text-stone-400">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className="size-2 animate-ping rounded-full bg-stone-800 dark:bg-stone-200" />
        Loading JobBuddy AI...
      </div>
    </div>
  )
}

async function DashboardLayoutLoader({ children }: { children: React.ReactNode }) {
  await connection()
  const cookieStore = await cookies()
  const sidebarState = cookieStore.get("sidebar_state")?.value
  const defaultOpen = sidebarState === "undefined" ? true : sidebarState === "true"

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub

  if (!userId) {
    redirect("/sign-in?next=/dashboard")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, avatar_url, has_onboarded, resume_url")
    .eq("id", userId)
    .maybeSingle()

  const user = {
    email: profile?.email || (data.claims.email as string | undefined),
    name: profile?.full_name,
    avatarUrl: profile?.avatar_url,
  }

  const showOnboarding = !profile?.has_onboarded && !profile?.resume_url

  return (
    <DashboardShell defaultOpen={defaultOpen} user={user}>
      {children}
      <OnboardingDialog open={showOnboarding} />
    </DashboardShell>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardLayoutFallback />}>
      <DashboardLayoutLoader>{children}</DashboardLayoutLoader>
    </Suspense>
  )
}




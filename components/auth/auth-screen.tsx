import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { AuthForm } from "@/components/auth/auth-form"
import { safeNextPath } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

type AuthScreenProps = {
  mode: "sign-in" | "sign-up"
  searchParams: Promise<{
    error?: string
    message?: string
    next?: string
  }>
}

export function AuthFallback() {
  return (
    <div className="min-h-svh bg-[#f4f1ea]" />
  )
}

export async function AuthScreen({ mode, searchParams }: AuthScreenProps) {
  await connection()
  const params = await searchParams
  const nextPath = safeNextPath(params.next ?? null)
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  if (data?.claims?.sub) {
    redirect(nextPath)
  }

  const isSignUp = mode === "sign-up"
  const title = isSignUp ? "Create your account" : "Welcome back"
  const description = isSignUp
    ? "Start tracking applications with a single, calm workspace."
    : "Sign in to pick up your applications where you left off."

  return (
    <div className="relative min-h-svh overflow-hidden bg-[#f4f1ea] text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(28,25,23,0.08),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(120,113,108,0.16),transparent_36%)]" />
      <div className="relative mx-auto grid min-h-svh w-full max-w-6xl items-center gap-12 px-5 py-8 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12">
        <section className="flex flex-col gap-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-foreground text-sm font-semibold text-background">
              AJ
            </span>
            <span className="text-sm font-medium tracking-wide">
              AI Job Agent
            </span>
          </Link>
          <div className="max-w-md space-y-4">
            <p className="text-xs font-medium tracking-[0.22em] text-stone-500 uppercase">
              Applications, organized
            </p>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-stone-950 sm:text-5xl">
              A quieter way to run your job search.
            </h1>
            <p className="text-base leading-7 text-stone-600">
              Keep roles, notes, and next steps in one place. Sign in with
              email or Google, then continue straight to your dashboard.
            </p>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-[0_24px_80px_-36px_rgba(28,25,23,0.45)] ring-1 ring-stone-900/5 sm:p-8">
          <div className="mb-6 space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>
          <AuthForm
            mode={mode}
            nextPath={nextPath}
            serverError={params.error}
            notice={params.message}
          />
        </section>
      </div>
    </div>
  )
}


"use server"

import { redirect } from "next/navigation"
import { getRequestOrigin, safeNextPath } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export type AuthFormState = {
  error?: string
  message?: string
}

export async function signIn(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const next = safeNextPath(formData.get("next"))

  if (!email || !password) {
    return { error: "Enter your email and password." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: error.message }
  }

  redirect(next)
}

export async function signUp(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const confirmPassword = String(formData.get("confirmPassword") ?? "")
  const fullName = String(formData.get("fullName") ?? "").trim()
  const next = safeNextPath(formData.get("next"))

  if (!email || !password) {
    return { error: "Enter your email and password." }
  }

  if (fullName.length > 120) {
    return { error: "Name must be 120 characters or fewer." }
  }

  if (password.length < 6) {
    return { error: "Use at least 6 characters for your password." }
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." }
  }

  const supabase = await createClient()
  const origin = await getRequestOrigin()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data.session) {
    redirect(next)
  }

  return {
    message: "Check your email for a confirmation link, then sign in.",
  }
}

export async function resendConfirmation(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim()

  if (!email) {
    return { error: "Enter the email address you used to sign up." }
  }

  const supabase = await createClient()
  const origin = await getRequestOrigin()
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/dashboard` },
  })

  if (error) {
    return { error: "Could not request a confirmation link. Please try again later." }
  }

  return { message: "If your account still needs confirmation, check your email for a new link." }
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(formData.get("next"))
  const origin = await getRequestOrigin()
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: "select_account" },
    },
  })

  if (error || !data.url) {
    const message = error?.message ?? "Google sign-in is unavailable."
    redirect(`/sign-in?error=${encodeURIComponent(message)}`)
  }

  redirect(data.url)
}

export async function signOut() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: "global" })

  if (error) {
    const { error: localError } = await supabase.auth.signOut({ scope: "local" })
    if (localError) {
      throw new Error("Could not sign out. Please try again.", { cause: localError })
    }
  }
  redirect("/sign-in")
}
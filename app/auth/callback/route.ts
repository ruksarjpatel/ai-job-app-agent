import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { safeNextPath } from "@/lib/auth"
import { getSupabaseEnv } from "@/lib/supabase/env"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const next = safeNextPath(requestUrl.searchParams.get("next"))
  const successUrl = new URL(next, requestUrl.origin)
  const response = NextResponse.redirect(successUrl)
  const { url, key } = getSupabaseEnv()

  if (!code) {
    return NextResponse.redirect(new URL("/auth/auth-code-error", requestUrl.origin))
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
        Object.entries(headers).forEach(([header, value]) => {
          response.headers.set(header, value)
        })
      },
    },
  })

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    return NextResponse.redirect(new URL("/auth/auth-code-error", requestUrl.origin))
  }

  return response
}

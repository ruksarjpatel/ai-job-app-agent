import { Suspense } from "react"
import { AuthFallback, AuthScreen } from "@/components/auth/auth-screen"

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string
    message?: string
    next?: string
  }>
}) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <AuthScreen mode="sign-in" searchParams={searchParams} />
    </Suspense>
  )
}

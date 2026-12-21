import Link from "next/link"
import { ResendConfirmationForm } from "./resend-confirmation-form"

export default function AuthCodeErrorPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f4f1ea] px-6">
      <div className="max-w-md space-y-4 rounded-3xl bg-white p-8 text-center shadow-[0_24px_80px_-36px_rgba(28,25,23,0.45)] ring-1 ring-stone-900/5">
        <h1 className="text-2xl font-semibold tracking-tight">
          We couldn&apos;t finish signing you in
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          The sign-in or confirmation link is invalid or has expired. If you signed
          up by email, request a new confirmation link below.
        </p>
        <ResendConfirmationForm />
        <Link
          href="/sign-in"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-foreground px-4 text-sm font-medium text-background"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  )
}

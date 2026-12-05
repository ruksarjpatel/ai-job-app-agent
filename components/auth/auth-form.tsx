"use client"

import { useActionState } from "react"
import Link from "next/link"
import {
  signIn,
  signInWithGoogle,
  signUp,
  type AuthFormState,
} from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: AuthFormState = {}

type AuthFormProps = {
  mode: "sign-in" | "sign-up"
  nextPath: string
  notice?: string
  serverError?: string
}

export function AuthForm({ mode, nextPath, notice, serverError }: AuthFormProps) {
  const action = mode === "sign-in" ? signIn : signUp
  const [state, formAction, pending] = useActionState(action, initialState)
  const error = state.error ?? serverError
  const message = state.message ?? notice
  const isSignUp = mode === "sign-up"

  return (
    <div className="flex flex-col gap-6">
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={nextPath} />
        <Button
          type="submit"
          variant="outline"
          className="h-11 w-full gap-2 rounded-xl text-sm"
        >
          <GoogleMark />
          Continue with Google
        </Button>
      </form>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px bg-border" />
        or
        <span className="h-px bg-border" />
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={nextPath} />

        {isSignUp ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="fullName" className="text-sm">
              Full name
            </Label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              className="h-11 rounded-xl px-3 text-sm md:text-sm"
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-sm">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="h-11 rounded-xl px-3 text-sm md:text-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-sm">
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            minLength={6}
            placeholder="At least 6 characters"
            className="h-11 rounded-xl px-3 text-sm md:text-sm"
          />
        </div>

        {isSignUp ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmPassword" className="text-sm">
              Confirm password
            </Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              placeholder="Repeat your password"
              className="h-11 rounded-xl px-3 text-sm md:text-sm"
            />
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        {message ? (
          <p
            role="status"
            className="rounded-xl bg-secondary px-3 py-2 text-sm text-secondary-foreground"
          >
            {message}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={pending}
          className="h-11 rounded-xl text-sm"
        >
          {pending
            ? "Please wait..."
            : isSignUp
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignUp ? "Already have an account?" : "New to AI Job Agent?"}{" "}
        <Link
          href={`${isSignUp ? "/sign-in" : "/sign-up"}?next=${encodeURIComponent(nextPath)}`}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.55-5.17 3.55-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.95H1.26v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.3A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.3V6.61H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.14 15.24 0 12 0 7.31 0 3.25 2.69 1.26 6.61l4.01 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}

"use client"

import { useActionState } from "react"
import { resendConfirmation, type AuthFormState } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: AuthFormState = {}

export function ResendConfirmationForm() {
  const [state, action, pending] = useActionState(resendConfirmation, initialState)

  return (
    <form action={action} className="space-y-3">
      <div className="space-y-2 text-left">
        <Label htmlFor="resend-email">Email address</Label>
        <Input id="resend-email" name="email" type="email" autoComplete="email" required />
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-muted-foreground">{state.message}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Requesting…" : "Resend confirmation link"}
      </Button>
    </form>
  )
}

import { headers } from "next/headers"

export function safeNextPath(value: FormDataEntryValue | string | null) {
  if (typeof value !== "string" || !value.startsWith("/dashboard")) {
    return "/dashboard"
  }
  if (value.startsWith("//") || value.includes("://")) {
    return "/dashboard"
  }
  return value
}

export async function getRequestOrigin() {
  const headerStore = await headers()
  const origin = headerStore.get("origin")
  if (origin) return origin

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host")
  const proto = headerStore.get("x-forwarded-proto") ?? "http"
  if (!host) return "http://localhost:3000"
  return `${proto}://${host}`
}

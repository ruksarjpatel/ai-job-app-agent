"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { signOut } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

const titleMap: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/jobs": "Jobs",
  "/dashboard/resume": "Resume",
  "/dashboard/profile": "Profile",
  "/dashboard/application-status": "Application Status",
  "/dashboard/billing": "Billing & Credits",
  "/dashboard/settings": "Profile Settings",
}

export function DashboardHeader() {
  const pathname = usePathname()
  const title = titleMap[pathname] || "Dashboard"

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2.5">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4 bg-border/60" />
        <h1 className="text-sm font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          {title}
        </h1>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    </header>
  )
}


"use client"

import * as React from "react"

import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"

type DashboardShellProps = {
  defaultOpen?: boolean
  user?: {
    email?: string | null
    name?: string | null
    avatarUrl?: string | null
  }
  children: React.ReactNode
}

export function DashboardShell({ defaultOpen = true, user, children }: DashboardShellProps) {
  return (
    <TooltipProvider delay={150}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <DashboardSidebar user={user} />
        <SidebarInset className="flex flex-col bg-stone-50/50 dark:bg-stone-950/50">
          <DashboardHeader />
          <div className="flex-1 p-4 md:p-6 lg:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

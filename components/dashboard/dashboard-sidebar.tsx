"use client"

import * as React from "react"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { NavMain } from "@/components/dashboard/nav-main"
import { NavFooter } from "@/components/dashboard/nav-footer"
import { NavUser } from "@/components/dashboard/nav-user"
import { SidebarCredits } from "@/components/dashboard/sidebar-credits"

type DashboardSidebarProps = {
  user?: {
    email?: string | null
    name?: string | null
    avatarUrl?: string | null
  }
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border/60 px-3 py-3 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-2.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/dashboard" className="block">
              <SidebarMenuButton
                size="lg"
                className="h-10 hover:bg-transparent active:bg-transparent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
                tooltip="JobBuddy AI"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                  JB
                </div>

                <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate text-[15px] font-bold text-foreground cursor-pointer ">
                    JobBuddy AI
                  </span>
                </div>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto px-2 py-2 group-data-[collapsible=icon]:px-2">
        <NavMain />
      </SidebarContent>

      <SidebarFooter className="gap-2 px-3 pb-3 pt-1.5 group-data-[collapsible=icon]:px-2">
        <SidebarCredits />
        <SidebarSeparator />
        <NavFooter />
        <SidebarSeparator />
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Briefcase02Icon,
  FileTextIcon,
  UserIcon,
  Task01Icon,
} from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const mainNavItems = [
  { title: "Jobs", href: "/dashboard/jobs", icon: Briefcase02Icon },
  { title: "Resume", href: "/dashboard/resume", icon: FileTextIcon },
  { title: "Profile", href: "/dashboard/profile", icon: UserIcon },
  { title: "Application Status", href: "/dashboard/application-status", icon: Task01Icon },
]

export function NavMain() {
  const pathname = usePathname()

  return (
    <SidebarGroup className="p-0">
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {mainNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))

            return (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} className="block">
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    className={cn(
                      "h-10 gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      "hover:bg-primary/20 hover:text-neutral-950 dark:hover:text-white",
                      isActive &&
                        "bg-primary/20 font-semibold text-neutral-950 dark:bg-primary/25 dark:text-white"
                    )}
                  >
                    <HugeiconsIcon icon={item.icon} strokeWidth={2} className="size-[18px] shrink-0" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CreditCardIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const footerNavItems = [
  { title: "Billing / Credits", href: "/dashboard/billing", icon: CreditCardIcon },
  { title: "Profile Settings", href: "/dashboard/settings", icon: Settings01Icon },
]

export function NavFooter() {
  const pathname = usePathname()

  return (
    <SidebarMenu className="gap-1">
      {footerNavItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + "/")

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
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  UserIcon,
  Settings01Icon,
  CreditCardIcon,
  Logout01Icon,
} from "@hugeicons/core-free-icons"

import { signOut } from "@/app/actions/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

type NavUserProps = {
  user?: {
    email?: string | null
    name?: string | null
    avatarUrl?: string | null
  }
}

export function NavUser({ user }: NavUserProps) {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  const userDisplayName = user?.name || user?.email?.split("@")[0] || "User"
  const userEmail = user?.email || "user@jobbuddy.ai"
  const initials = userDisplayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={userDisplayName}
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <Avatar size="sm">
              {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={userDisplayName} /> : null}
              <AvatarFallback className="bg-stone-900 font-medium text-xs text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-xs leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate font-medium text-stone-950 dark:text-stone-100">{userDisplayName}</span>
              <span className="truncate text-[0.7rem] text-muted-foreground">{userEmail}</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isCollapsed ? "right" : "top"} align="start" sideOffset={8} className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-2 py-1.5 text-left text-xs">
                  <Avatar size="sm">
                    {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={userDisplayName} /> : null}
                    <AvatarFallback className="bg-stone-900 font-medium text-xs text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid min-w-0 flex-1 text-xs leading-tight">
                    <span className="truncate font-semibold text-stone-900 dark:text-stone-100">{userDisplayName}</span>
                    <span className="truncate text-[0.7rem] text-muted-foreground">{userEmail}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                <HugeiconsIcon icon={UserIcon} strokeWidth={2} />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
                <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/dashboard/billing" />}>
                <HugeiconsIcon icon={CreditCardIcon} strokeWidth={2} />
                <span>Billing & Credits</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={async () => {
                await signOut()
              }}
            >
              <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

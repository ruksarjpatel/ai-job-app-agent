"use client"

import * as React from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Coins01Icon } from "@hugeicons/core-free-icons"

import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

export function SidebarCredits() {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  const remainingCredits = 150
  const totalCredits = 200
  const creditPercent = Math.round((remainingCredits / totalCredits) * 100)

  if (isCollapsed) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <Link href="/dashboard/billing" className="block">
            <SidebarMenuButton
              tooltip={`Credits remaining: ${remainingCredits}/${totalCredits}`}
              className="justify-center hover:bg-primary/20"
            >
              <HugeiconsIcon icon={Coins01Icon} strokeWidth={2} className="text-primary" />
              <span className="sr-only">Credits</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/[0.06] p-3 shadow-2xs dark:border-primary/25 dark:bg-primary/[0.08]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-neutral-700 dark:text-neutral-300">
          Credits remaining
        </span>
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
          <HugeiconsIcon icon={Coins01Icon} strokeWidth={2} className="size-4" />
        </div>
      </div>

      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-lg font-bold text-neutral-950 tabular-nums dark:text-neutral-50">
          {remainingCredits}
        </span>
        <span className="text-xs font-normal text-neutral-400 tabular-nums dark:text-neutral-500">
          / {totalCredits}
        </span>
      </div>

      <Progress value={creditPercent} className="mt-2">
        <ProgressTrack className="h-1.5 rounded-full bg-neutral-200/80 dark:bg-neutral-800">
          <ProgressIndicator className="rounded-full bg-primary" />
        </ProgressTrack>
      </Progress>

      <div className="mt-2">
        <Link
          href="/dashboard/billing"
          className="inline-block text-xs font-medium text-primary hover:underline"
        >
          Manage billing and credits
        </Link>
      </div>
    </div>
  )
}

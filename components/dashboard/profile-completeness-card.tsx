"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, AlertCircleIcon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

export interface ProfileSectionProgress {
  id: string
  label: string
  percentage: number
}

interface ProfileCompletenessCardProps {
  overallPercentage: number
  sections: ProfileSectionProgress[]
}

export function ProfileCompletenessCard({
  overallPercentage,
  sections,
}: ProfileCompletenessCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(overallPercentage)))

  // Circular SVG geometry
  const size = 128
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (clamped / 100) * circumference

  // Dynamic color coding based on percentage fill (#4F46E5 primary for strong)
  const getColorClasses = (pct: number) => {
    if (pct < 40) {
      return {
        stroke: "stroke-rose-500",
        bar: "bg-rose-500",
        text: "text-rose-600 dark:text-rose-400",
        badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
        statusLabel: "Needs attention",
      }
    }
    if (pct < 80) {
      return {
        stroke: "stroke-amber-500",
        bar: "bg-amber-500",
        text: "text-amber-600 dark:text-amber-400",
        badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        statusLabel: "In progress",
      }
    }
    return {
      stroke: "stroke-primary",
      bar: "bg-primary",
      text: "text-primary",
      badgeBg: "bg-primary/15 text-primary",
      statusLabel: "Strong profile",
    }
  }

  const theme = getColorClasses(clamped)

  return (
    <div className="sticky top-6 rounded-2xl border border-neutral-200/80 bg-card p-5 shadow-2xs dark:border-neutral-800">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
            Profile Completeness
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Complete sections for stronger AI job matching
          </p>
        </div>
      </div>

      {/* Circular Progress Ring */}
      <div className="my-5 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              strokeWidth={strokeWidth}
              className="stroke-neutral-200/80 dark:stroke-neutral-800"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={cn("transition-all duration-500 ease-out", theme.stroke)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("text-2xl font-bold tabular-nums", theme.text)}>
              {clamped}%
            </span>
            <span className="text-[11px] font-medium text-neutral-400">complete</span>
          </div>
        </div>

        <span
          className={cn(
            "mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            theme.badgeBg
          )}
        >
          <HugeiconsIcon
            icon={clamped >= 40 ? CheckmarkCircle02Icon : AlertCircleIcon}
            strokeWidth={2}
            className="size-3.5"
          />
          {theme.statusLabel}
        </span>
      </div>

      {/* Per-Section Progress Breakdown */}
      <div className="space-y-3 border-t border-neutral-200/80 pt-4 dark:border-neutral-800">
        {sections.map((section) => {
          const secPct = Math.max(0, Math.min(100, Math.round(section.percentage)))
          const secTheme = getColorClasses(secPct)

          return (
            <div key={section.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  {section.label}
                </span>
                <span className={cn("font-semibold tabular-nums", secTheme.text)}>
                  {secPct}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800">
                <div
                  className={cn("h-full rounded-full transition-all duration-300", secTheme.bar)}
                  style={{ width: `${secPct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

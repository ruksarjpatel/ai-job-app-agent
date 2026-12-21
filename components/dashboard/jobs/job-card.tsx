"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Bookmark02Icon,
  LinkSquare02Icon,
  Location01Icon,
  Briefcase02Icon,
  StarIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { JobRecord, toggleSaveJobAction, markJobAppliedAction } from "@/app/actions/jobs"
import { getPlatformConfig } from "@/lib/jobs/platform-logos"
import { cn } from "@/lib/utils"

function PlatformBadgeLogo({ platform }: { platform: string }) {
  const config = getPlatformConfig(platform)
  const [error, setError] = React.useState(false)

  if (error) {
    return <span className="text-[9px] font-bold leading-none">{config.initials}</span>
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={config.logo}
      alt={`${config.name} logo`}
      onError={() => setError(true)}
      className="size-full shrink-0 object-contain"
    />
  )
}

export function JobCard({ job, onUpdateJob }: { job: JobRecord; onUpdateJob: (j: JobRecord) => void }) {
  const [isSaving, setIsSaving] = React.useState(false)
  const [isUpdatingApplied, setIsUpdatingApplied] = React.useState(false)
  const [logoError, setLogoError] = React.useState(false)

  const handleSaveToggle = async () => {
    setIsSaving(true)
    const prevSaved = job.saved_status
    onUpdateJob({ ...job, saved_status: !prevSaved })
    const res = await toggleSaveJobAction(job.id, prevSaved)
    if (!res.success) onUpdateJob({ ...job, saved_status: prevSaved })
    setIsSaving(false)
  }

  const handleOpenJobLink = () => {
    window.open(job.job_url, "_blank", "noopener,noreferrer")
  }

  const handleMarkApplied = async () => {
    if (job.applied_status || isUpdatingApplied) return
    setIsUpdatingApplied(true)
    const prevApplied = job.applied_status
    onUpdateJob({ ...job, applied_status: true })
    const res = await markJobAppliedAction(job.id)
    if (!res.success) {
      onUpdateJob({ ...job, applied_status: prevApplied })
    }
    setIsUpdatingApplied(false)
  }

  const initials = (job.company || "Company")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const tagsList = Array.isArray(job.tags) ? job.tags : []

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-card p-4 shadow-2xs transition-all duration-200 hover:border-primary/30 hover:shadow-md dark:border-neutral-800">
      {/* Top Row: Company Logo + Role/Company + Platform Badge + Bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 p-1 font-bold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            {job.company_logo && !logoError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={job.company_logo}
                alt={job.company || "Company logo"}
                className="size-full object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-xs font-bold">{initials}</span>
            )}
          </div>

          <div className="min-w-0">
            <h3
              className="truncate text-sm font-bold text-neutral-900 dark:text-neutral-100"
              title={job.title}
            >
              {job.title}
            </h3>
            <p className="truncate text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {job.company}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-50 px-2 py-0.5 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800/60 dark:text-neutral-300"
          >
            <span className="flex size-3.5 shrink-0 items-center justify-center overflow-hidden">
              <PlatformBadgeLogo platform={job.platform} />
            </span>
            <span>{job.platform}</span>
          </Badge>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isSaving}
            onClick={handleSaveToggle}
            title={job.saved_status ? "Remove from saved" : "Save job"}
            className={cn(
              "size-8 rounded-xl transition-colors",
              job.saved_status
                ? "bg-primary/10 text-primary hover:bg-primary/20 dark:bg-primary/20"
                : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800"
            )}
          >
            <HugeiconsIcon
              icon={Bookmark02Icon}
              strokeWidth={2}
              className={cn("size-4", job.saved_status && "fill-current")}
            />
          </Button>
        </div>
      </div>

      {/* Middle Row: Metadata & Skill Tags */}
      <div className="flex flex-wrap items-center gap-1.5">
        {job.location && (
          <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            <HugeiconsIcon
              icon={Location01Icon}
              strokeWidth={2}
              className="size-3 shrink-0 text-neutral-400"
            />
            {job.location}
          </span>
        )}
        {job.salary && (
          <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            {job.salary}
          </span>
        )}
        {job.job_type && (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
            <HugeiconsIcon
              icon={Briefcase02Icon}
              strokeWidth={2}
              className="size-3 shrink-0 text-blue-500"
            />
            {job.job_type}
          </span>
        )}
        {job.experience_level && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            <HugeiconsIcon
              icon={StarIcon}
              strokeWidth={2}
              className="size-3 shrink-0 text-amber-500"
            />
            {job.experience_level}
          </span>
        )}
        {tagsList.slice(0, 4).map((tag, i) => (
          <span
            key={i}
            className="rounded-full border border-neutral-200/60 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Bottom Row: Match Score + Mark Applied + Apply Now */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <div className="w-36 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-neutral-500">Match Score</span>
            <span className="font-bold text-primary">{job.match_score}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <div
              className="h-full rounded-full bg-linear-to-r from-primary to-indigo-500 transition-all duration-500"
              style={{ width: `${Math.max(10, Math.min(100, job.match_score))}%` }}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={job.applied_status || isUpdatingApplied}
            onClick={handleMarkApplied}
            className={cn(
              "h-8 rounded-xl px-3 text-xs font-semibold transition-all",
              job.applied_status
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
            )}
          >
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="mr-1 size-3.5" />
            <span>{job.applied_status ? "Applied" : "Mark Applied"}</span>
          </Button>

          <Button
            type="button"
            onClick={handleOpenJobLink}
            className="h-8 rounded-xl bg-primary px-4 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-primary/90"
          >
            <span>Apply Now</span>
            <HugeiconsIcon icon={LinkSquare02Icon} strokeWidth={2} className="ml-1 size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
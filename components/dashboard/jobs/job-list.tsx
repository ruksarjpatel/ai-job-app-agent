"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { RefreshIcon, AlertCircleIcon, Search01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { JobRecord } from "@/app/actions/jobs"
import { JobCard } from "./job-card"
import { JobCardSkeleton } from "./job-card-skeleton"

interface JobListProps {
  jobs: JobRecord[]
  isLoading: boolean
  isRefreshing: boolean
  error: string | null
  onRefresh: () => void
  onUpdateJob: (updated: JobRecord) => void
}

export function JobList({
  jobs,
  isLoading,
  isRefreshing,
  error,
  onRefresh,
  onUpdateJob,
}: JobListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">Top Job Matches</h2>
        </div>
        <div className="flex flex-col gap-3">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center dark:border-rose-900/40 dark:bg-rose-950/20">
        <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-8 text-rose-500" />
        <h3 className="mt-2 text-sm font-bold text-neutral-900 dark:text-neutral-100">Failed to load jobs</h3>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{error}</p>
        <Button onClick={onRefresh} className="mt-4 h-8 rounded-xl bg-primary px-4 text-xs font-semibold text-white">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            Top Job Matches ({jobs.length})
          </h2>
          <p className="text-xs text-neutral-500">Sorted by AI profile match score</p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-8 rounded-xl px-3 text-xs font-medium"
        >
          <HugeiconsIcon
            icon={RefreshIcon}
            strokeWidth={2}
            className={`mr-1.5 size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh Matches"}
        </Button>
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-card p-12 text-center dark:border-neutral-800">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-neutral-100 dark:bg-neutral-800">
            <HugeiconsIcon icon={Search01Icon} strokeWidth={2} className="size-6 text-neutral-400" />
          </div>
          <h3 className="mt-4 text-sm font-bold text-neutral-900 dark:text-neutral-100">No jobs found</h3>
          <p className="mt-1 max-w-sm text-xs text-neutral-500 dark:text-neutral-400">
            Select one or more platforms above or click Refresh to fetch fresh job openings matching your profile.
          </p>
          <Button onClick={onRefresh} className="mt-4 h-8 rounded-xl bg-primary px-4 text-xs font-semibold text-white">
            Fetch Jobs Now
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onUpdateJob={onUpdateJob} />
          ))}
        </div>
      )}
    </div>
  )
}
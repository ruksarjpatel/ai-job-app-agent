"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { SparklesIcon, Briefcase02Icon } from "@hugeicons/core-free-icons"
import { PlatformSelector } from "@/components/dashboard/jobs/platform-selector"
import { JobList } from "@/components/dashboard/jobs/job-list"
import { JobsSidebar } from "@/components/dashboard/jobs/jobs-sidebar"
import { fetchJobsAction, JobRecord } from "@/app/actions/jobs"

export function JobsClientPage({ profile }: { profile: any }) {
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<string[]>(() => ["greenhouse", "lever"])

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("selected_job_platforms")
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSelectedPlatforms(parsed.map((p: string) => p.toLowerCase()))
          }
        } catch {}
      }
    }
  }, [])


  const [jobs, setJobs] = React.useState<JobRecord[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleSelectionChange = (newSelection: string[]) => {
    setSelectedPlatforms(newSelection)
    if (typeof window !== "undefined") {
      localStorage.setItem("selected_job_platforms", JSON.stringify(newSelection))
    }
  }

  const loadJobs = React.useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) {
        setIsRefreshing(true)
      } else {
        setIsLoading(true)
      }
      setError(null)

      try {
        const res = await fetchJobsAction(selectedPlatforms, forceRefresh)
        if (!res.success) {
          setError(res.error || "Failed to fetch jobs")
        } else {
          setJobs(res.jobs)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error occurred")
      } finally {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    },
    [selectedPlatforms]
  )

  React.useEffect(() => {
    loadJobs(false)
  }, [loadJobs])

  const handleUpdateJob = (updatedJob: JobRecord) => {
    setJobs((prev) => prev.map((j) => (j.id === updatedJob.id ? updatedJob : j)))
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-3.5" />
            <span>AI Job Agent Active</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl dark:text-neutral-50">
            Welcome to your AI Job Feed
          </h1>
          <p className="text-xs text-neutral-600 sm:text-sm dark:text-neutral-400">
            Discover tailored opportunities automatically scraped from Greenhouse, Lever, Workable, and Wellfound, scored against your skills and profile.
          </p>
        </div>
        <HugeiconsIcon
          icon={Briefcase02Icon}
          strokeWidth={1.5}
          className="absolute -bottom-6 -right-6 size-48 text-primary/10 pointer-events-none"
        />
      </div>

      {/* Main Grid: Feed + Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Feed Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Multi-Select Platform Cards */}
          <PlatformSelector
            selectedPlatforms={selectedPlatforms}
            onSelectionChange={handleSelectionChange}
          />

          {/* Top Job Matches List */}
          <JobList
            jobs={jobs}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            error={error}
            onRefresh={() => loadJobs(true)}
            onUpdateJob={handleUpdateJob}
          />
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1">
          <JobsSidebar profile={profile} />
        </div>
      </div>
    </div>
  )
}

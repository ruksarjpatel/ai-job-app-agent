"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Bookmark02Icon, LinkSquare02Icon, Time01Icon } from "@hugeicons/core-free-icons"
import { ProfileCompletenessCard, ProfileSectionProgress } from "@/components/dashboard/profile-completeness-card"
import { getRecentActivityAction, JobRecord } from "@/app/actions/jobs"

interface JobsSidebarProps {
  profile: any
  jobs?: JobRecord[]
}

export function JobsSidebar({ profile, jobs }: JobsSidebarProps) {
  const [activity, setActivity] = React.useState<{
    savedCount: number
    appliedCount: number
    recentEvents: Array<{ id: string; title: string; company: string; type: string; time: string }>
  }>({
    savedCount: 0,
    appliedCount: 0,
    recentEvents: [],
  })

  React.useEffect(() => {
    async function loadActivity() {
      const res = await getRecentActivityAction()
      setActivity(res)
    }
    loadActivity()
  }, [jobs])

  const { overallPercentage, sections } = React.useMemo(() => {
    if (!profile) return { overallPercentage: 0, sections: [] }

    const fullName = profile.full_name || ""
    const email = profile.email || ""
    const phone = profile.phone || ""
    const location = profile.location || ""
    const summary = profile.professional_summary || ""
    const skills = Array.isArray(profile.skills) ? profile.skills : []
    const workExperience = Array.isArray(profile.work_experience) ? profile.work_experience : []
    const education = Array.isArray(profile.education) ? profile.education : []
    const projects = Array.isArray(profile.projects) ? profile.projects : []

    const personalPct = ([fullName, email, phone, location].filter(Boolean).length / 4) * 100
    const summaryPct = summary ? 100 : 0
    const skillsPct = skills.length >= 5 ? 100 : (skills.length / 5) * 100
    const expPct = workExperience.length > 0 ? 100 : 0
    const eduPct = education.length > 0 ? 100 : 0
    const projPct = projects.length > 0 ? 100 : 0

    const sectionList: ProfileSectionProgress[] = [
      { id: "personal", label: "Personal info", percentage: personalPct },
      { id: "summary", label: "Summary & links", percentage: summaryPct },
      { id: "skills", label: "Skills", percentage: skillsPct },
      { id: "experience", label: "Experience", percentage: expPct },
      { id: "education", label: "Education", percentage: eduPct },
      { id: "projects", label: "Projects", percentage: projPct },
    ]

    const avg = sectionList.reduce((acc, item) => acc + item.percentage, 0) / sectionList.length
    return { overallPercentage: avg, sections: sectionList }
  }, [profile])

  return (
    <div className="space-y-6">
      <ProfileCompletenessCard overallPercentage={overallPercentage} sections={sections} />

      <div className="rounded-2xl border border-neutral-200/80 bg-card p-5 shadow-2xs dark:border-neutral-800">
        <h2 className="flex items-center gap-2 text-sm font-bold text-neutral-950 dark:text-neutral-50">
          <HugeiconsIcon icon={Time01Icon} strokeWidth={2} className="size-4 text-primary" />
          Recent Activity
        </h2>
        <p className="mt-0.5 text-xs text-neutral-500">Tracked interactions</p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-neutral-100 p-2.5 dark:bg-neutral-800">
            <span className="block text-base font-bold text-neutral-900 dark:text-neutral-100">
              {activity.savedCount}
            </span>
            <span className="text-[11px] font-medium text-neutral-500">Saved</span>
          </div>
          <div className="rounded-xl bg-neutral-100 p-2.5 dark:bg-neutral-800">
            <span className="block text-base font-bold text-neutral-900 dark:text-neutral-100">
              {activity.appliedCount}
            </span>
            <span className="text-[11px] font-medium text-neutral-500">Applied</span>
          </div>
        </div>

        {activity.recentEvents.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {activity.recentEvents.map((evt) => (
              <div key={evt.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 overflow-hidden">
                  <HugeiconsIcon
                    icon={evt.type === "applied" ? LinkSquare02Icon : Bookmark02Icon}
                    strokeWidth={2}
                    className="size-3.5 shrink-0 text-primary"
                  />
                  <span className="truncate font-medium text-neutral-800 dark:text-neutral-200">
                    {evt.title}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] text-neutral-400">{evt.time}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-center text-xs text-neutral-400">No activity logged yet.</p>
        )}
      </div>
    </div>
  )
}
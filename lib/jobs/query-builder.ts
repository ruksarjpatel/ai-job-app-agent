export interface UserProfileForJobs {
  role?: string
  tech_stack?: string[]
  skills?: string[]
  work_experience?: Array<{ title?: string; company?: string; duration?: string }>
  education?: Array<{ degree?: string; institution?: string }>
  location?: string
  job_type?: string
}

export function buildPlatformQuery(platform: string, profile: UserProfileForJobs): string {
  const role =
    profile.role ||
    profile.work_experience?.[0]?.title ||
    (profile.skills && profile.skills.length > 0 ? `${profile.skills[0]} Developer` : "Software Engineer")

  const primarySkill = profile.tech_stack?.[0] || profile.skills?.[0] || "React"
  const location = profile.location || ""

  let siteFilter = ""
  switch (platform.toLowerCase()) {
    case "greenhouse":
      siteFilter = "site:boards.greenhouse.io"
      break
    case "lever":
      siteFilter = "site:jobs.lever.co"
      break
    case "workable":
      siteFilter = "site:apply.workable.com"
      break
    case "wellfound":
      siteFilter = "site:wellfound.com/jobs"
      break
    default:
      siteFilter = `site:${platform.toLowerCase()}.com`
  }

  const queryParts = [siteFilter, `"${role}"`, primarySkill, location].filter(Boolean)
  return queryParts.join(" ")
}
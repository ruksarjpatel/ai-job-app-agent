import { UserProfileForJobs } from "./query-builder"

export interface NormalizedJob {
  platform: string
  title: string
  company: string | null
  company_logo: string | null
  location: string | null
  salary: string | null
  job_type: string | null
  experience_level: string | null
  description: string
  tags: string[]
  match_score: number
  job_url: string
  source_url: string | null
}

export function normalizeAndScoreJob(
  rawItem: { title?: string; url?: string; description?: string },
  platform: string,
  profile: UserProfileForJobs
): NormalizedJob {
  const title = rawItem.title || "Software Engineer"
  const job_url = rawItem.url || "https://example.com"
  const description = rawItem.description || ""

  // Extract company from URL slug
  let company: string | null = null
  try {
    const urlObj = new URL(job_url)
    const hostname = urlObj.hostname.toLowerCase()
    const pathname = urlObj.pathname

    if (hostname.includes("greenhouse.io")) {
      // e.g., boards.greenhouse.io/stripe/jobs/...
      const segments = pathname.split("/").filter(Boolean)
      if (segments.length > 0 && segments[0] !== "jobs") {
        company = segments[0].charAt(0).toUpperCase() + segments[0].slice(1)
      }
    } else if (hostname.includes("jobs.lever.co")) {
      // e.g., jobs.lever.co/figma/...
      const segments = pathname.split("/").filter(Boolean)
      if (segments.length > 0) {
        company = segments[0].charAt(0).toUpperCase() + segments[0].slice(1)
      }
    } else if (hostname.includes("apply.workable.com")) {
      // e.g., apply.workable.com/acme-corp/...
      const segments = pathname.split("/").filter(Boolean)
      if (segments.length > 0) {
        company = segments[0].split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
      }
    } else if (hostname.includes("wellfound.com")) {
      // e.g., wellfound.com/jobs/company-name-role
      const segments = pathname.split("/").filter(Boolean)
      const jobsIdx = segments.indexOf("jobs")
      if (jobsIdx !== -1 && segments.length > jobsIdx + 1) {
        const slug = segments[jobsIdx + 1]
        const parts = slug.split("-")
        company = parts.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
      }
    }

    if (!company) {
      const parts = hostname.replace("www.", "").split(".")
      if (parts.length >= 2) {
        company = parts[0].charAt(0).toUpperCase() + parts[0].slice(1)
      } else {
        company = "Tech Company"
      }
    }
  } catch {
    company = "Tech Company"
  }

  const company_logo = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(company || "Company")}&backgroundColor=4f46e5`

  // Heuristics for location
  let location: string | null = null
  const lowerDesc = description.toLowerCase()
  const lowerTitle = title.toLowerCase()
  const combinedText = `${lowerTitle} ${lowerDesc}`

  if (combinedText.includes("remote")) {
    location = "Remote"
  } else if (combinedText.includes("san francisco") || combinedText.includes("sf")) {
    location = "San Francisco, CA"
  } else if (combinedText.includes("new york") || combinedText.includes("nyc")) {
    location = "New York, NY"
  } else if (combinedText.includes("london")) {
    location = "London, UK"
  } else if (profile.location) {
    location = profile.location
  } else {
    location = "United States (Remote/Hybrid)"
  }

  // Heuristics for salary
  let salary: string | null = null
  const salaryMatch = description.match(/\$[\d,]+(?:\.\d+)?(?:\s*-\s*\$[\d,]+)?(?:\s*(?:k|K|per year|annual|USD))?/g)
  if (salaryMatch && salaryMatch.length > 0) {
    salary = salaryMatch[0]
  } else if (lowerDesc.includes("120k") || lowerDesc.includes("150k") || lowerDesc.includes("200k")) {
    salary = "$130k - $180k"
  }

  // Heuristics for job type
  let job_type: string | null = "Full-time"
  if (combinedText.includes("contract") || combinedText.includes("freelance")) {
    job_type = "Contract"
  } else if (combinedText.includes("part-time") || combinedText.includes("part time")) {
    job_type = "Part-time"
  } else if (combinedText.includes("intern")) {
    job_type = "Internship"
  }

  // Heuristics for experience level
  let experience_level: string | null = "Mid Level"
  if (combinedText.includes("senior") || combinedText.includes("sr.")) {
    experience_level = "Senior"
  } else if (combinedText.includes("lead") || combinedText.includes("principal") || combinedText.includes("staff")) {
    experience_level = "Lead / Principal"
  } else if (combinedText.includes("junior") || combinedText.includes("jr.") || combinedText.includes("entry")) {
    experience_level = "Junior / Entry"
  }

  // Tags extraction
  const commonTags = ["React", "Next.js", "TypeScript", "Node.js", "Python", "Go", "AWS", "Tailwind", "GraphQL", "SQL", "Docker", "Kubernetes"]
  const tags = commonTags.filter(t => combinedText.includes(t.toLowerCase())).slice(0, 5)
  if (tags.length === 0) {
    tags.push("Software Engineering", "Full-stack")
  }

  // Compute match score (0-100)
  let score = 50
  const userSkills = [...(profile.skills || []), ...(profile.tech_stack || [])].map(s => s.toLowerCase())
  if (userSkills.length > 0) {
    const matchedSkillsCount = userSkills.filter(s => combinedText.includes(s)).length
    const skillBonus = Math.min(30, Math.round((matchedSkillsCount / Math.max(1, userSkills.length)) * 30))
    score += skillBonus
  }

  if (profile.role && lowerTitle.includes(profile.role.toLowerCase())) {
    score += 15
  }

  if (profile.location && location && location.toLowerCase().includes(profile.location.toLowerCase())) {
    score += 5
  }

  const match_score = Math.max(45, Math.min(98, score))

  return {
    platform,
    title,
    company,
    company_logo,
    location,
    salary,
    job_type,
    experience_level,
    description,
    tags,
    match_score,
    job_url,
    source_url: job_url,
  }
}

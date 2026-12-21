"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { fetchPlatformJobsFromTavily } from "@/lib/jobs/tavily"
import { UserProfileForJobs } from "@/lib/jobs/query-builder"

export interface JobRecord {
  id: string
  user_id: string
  platform: string
  title: string
  company: string | null
  company_logo: string | null
  location: string | null
  salary: string | null
  job_type: string | null
  experience_level: string | null
  description: string | null
  tags: string[]
  match_score: number
  job_url: string
  source_url: string | null
  applied_status: boolean
  saved_status: boolean
  fetched_at: string
  created_at: string
}

export async function fetchJobsAction(platforms: string[], forceRefresh = false) {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  const userId = user?.id

  if (authError || !userId) {
    console.error("fetchJobsAction auth failed:", authError?.message || "No active user session")
    return { success: false, error: "Unauthorized user session", jobs: [] }
  }

  const targetPlatforms =
    platforms && platforms.length > 0 ? platforms : ["greenhouse", "lever", "workable", "wellfound"]

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  const workExperience = Array.isArray(profile?.work_experience) ? profile.work_experience : []
  const education = Array.isArray(profile?.education) ? profile.education : []
  const skills = Array.isArray(profile?.skills) ? profile.skills : []

  const userProfile: UserProfileForJobs = {
    role:
      profile?.target_role ||
      workExperience[0]?.title ||
      (skills[0] ? `${skills[0]} Developer` : "React Frontend Developer"),
    tech_stack: skills,
    skills,
    work_experience: workExperience,
    education,
    location: profile?.location || "San Francisco",
    job_type: "Remote",
  }

  const SIX_HOURS_MS = 6 * 60 * 60 * 1000
  const now = new Date()
  const jobsToReturn: JobRecord[] = []
  let lastErrorMessage: string | null = null

  for (const platform of targetPlatforms) {
    let shouldFetchJobs = forceRefresh

    if (!shouldFetchJobs) {
      const { data: existingJobs, error: existingErr } = await supabase
        .from("jobs")
        .select("*")
        .eq("user_id", userId)
        .ilike("platform", platform)
        .order("fetched_at", { ascending: false })

      if (existingErr) {
        console.error(`Error reading cached jobs for ${platform}:`, existingErr.message)
      }

      if (existingJobs && existingJobs.length > 0) {
        const latestFetched = new Date(existingJobs[0].fetched_at).getTime()
        if (now.getTime() - latestFetched < SIX_HOURS_MS) {
          jobsToReturn.push(...(existingJobs as JobRecord[]))
          continue
        }
      }
      shouldFetchJobs = true
    }

    if (shouldFetchJobs) {
      const normalizedJobs = await fetchPlatformJobsFromTavily(platform, userProfile)
      console.log(`Platform ${platform}: fetched ${normalizedJobs.length} normalized jobs`)

      for (const nJob of normalizedJobs) {
        const { data: existingRecord } = await supabase
          .from("jobs")
          .select("applied_status, saved_status")
          .eq("user_id", userId)
          .eq("job_url", nJob.job_url)
          .maybeSingle()

        const applied_status = existingRecord ? existingRecord.applied_status : false
        const saved_status = existingRecord ? existingRecord.saved_status : false

        const { data: upsertedJob, error: upsertErr } = await supabase
          .from("jobs")
          .upsert(
            {
              user_id: userId,
              platform: nJob.platform,
              title: nJob.title,
              company: nJob.company,
              company_logo: nJob.company_logo,
              location: nJob.location,
              salary: nJob.salary,
              job_type: nJob.job_type,
              experience_level: nJob.experience_level,
              description: nJob.description,
              tags: nJob.tags,
              match_score: nJob.match_score,
              job_url: nJob.job_url,
              source_url: nJob.source_url,
              applied_status,
              saved_status,
              fetched_at: now.toISOString(),
            },
            { onConflict: "user_id,job_url" }
          )
          .select("*")
          .single()

        if (upsertErr) {
          console.error("Supabase job upsert error:", upsertErr)
          lastErrorMessage = upsertErr.message
          continue
        }

        if (upsertedJob) {
          jobsToReturn.push(upsertedJob as JobRecord)
        }
      }
    }
  }

  if (jobsToReturn.length === 0 && lastErrorMessage) {
    return { success: false, error: lastErrorMessage, jobs: [] }
  }

  jobsToReturn.sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
  revalidatePath("/dashboard/jobs")
  return { success: true, jobs: jobsToReturn }
}

export async function toggleSaveJobAction(jobId: string, currentSavedStatus: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const userId = user?.id

  if (!userId) {
    return { success: false, error: "Unauthorized" }
  }

  const { error } = await supabase
    .from("jobs")
    .update({ saved_status: !currentSavedStatus })
    .eq("id", jobId)
    .eq("user_id", userId)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/dashboard/jobs")
  return { success: true, saved_status: !currentSavedStatus }
}

export async function markJobAppliedAction(jobId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const userId = user?.id

  if (!userId) {
    return { success: false, error: "Unauthorized" }
  }

  const { error } = await supabase
    .from("jobs")
    .update({ applied_status: true })
    .eq("id", jobId)
    .eq("user_id", userId)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/dashboard/jobs")
  return { success: true }
}

export async function getRecentActivityAction() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const userId = user?.id

  if (!userId) {
    return { savedCount: 0, appliedCount: 0, recentEvents: [] }
  }

  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, company, applied_status, saved_status, fetched_at")
    .eq("user_id", userId)

  if (!jobs) {
    return { savedCount: 0, appliedCount: 0, recentEvents: [] }
  }

  const savedCount = jobs.filter((j) => j.saved_status).length
  const appliedCount = jobs.filter((j) => j.applied_status).length

  const recentEvents = jobs
    .filter((j) => j.saved_status || j.applied_status)
    .slice(0, 5)
    .map((j) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      type: j.applied_status ? "applied" : "saved",
      time: new Date(j.fetched_at).toLocaleDateString(),
    }))

  return { savedCount, appliedCount, recentEvents }
}
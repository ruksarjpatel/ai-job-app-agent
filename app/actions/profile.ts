"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  if (!userId) {
    return { success: false, error: "Unauthorized user session" }
  }

  const full_name = String(formData.get("full_name") || "").trim()
  const phone = String(formData.get("phone") || "").trim()
  const location = String(formData.get("location") || "").trim()
  const website = String(formData.get("website") || "").trim()
  const linkedin = String(formData.get("linkedin") || "").trim()
  const github = String(formData.get("github") || "").trim()
  const professional_summary = String(formData.get("professional_summary") || "").trim()

  const skillsRaw = String(formData.get("skills_json") || "[]")
  const workExperienceRaw = String(formData.get("work_experience_json") || "[]")
  const educationRaw = String(formData.get("education_json") || "[]")
  const projectsRaw = String(formData.get("projects_json") || "[]")

  let skills = []
  let work_experience = []
  let education = []
  let projects = []

  try {
    skills = JSON.parse(skillsRaw)
    work_experience = JSON.parse(workExperienceRaw)
    education = JSON.parse(educationRaw)
    projects = JSON.parse(projectsRaw)
  } catch (err) {
    return { success: false, error: "Invalid JSON format in dynamic sections." }
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name,
      phone,
      location,
      website,
      linkedin,
      github,
      professional_summary,
      skills,
      work_experience,
      education,
      projects,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)

  if (error) {
    console.error("Update Profile Error:", error)
    return { success: false, error: error.message }
  }

  revalidatePath("/dashboard/profile")
  revalidatePath("/dashboard", "layout")
  return { success: true }
}

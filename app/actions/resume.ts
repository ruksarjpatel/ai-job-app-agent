"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { parseResumeWithGemini } from "@/lib/resume-parser"

export async function uploadAndParseResumeAction(formData: FormData) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  if (!userId) {
    return { success: false, error: "Unauthorized user session" }
  }

  const file = formData.get("resume") as File | null
  if (!file || file.size === 0) {
    return { success: false, error: "Please upload a valid resume file." }
  }

  if (file.size > 10 * 1024 * 1024) {
    return { success: false, error: "File size exceeds 10MB limit." }
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // 1. Upload file to Supabase Storage bucket 'resumes'
    const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`
    const filePath = `${userId}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(filePath, buffer, {
        contentType: file.type || "application/pdf",
        upsert: true,
      })

    if (uploadError) {
      console.error("Supabase Storage Upload Error:", uploadError)
      return { success: false, error: `Storage upload failed: ${uploadError.message}` }
    }

    const { data: publicUrlData } = supabase.storage
      .from("resumes")
      .getPublicUrl(filePath)

    const resumeUrl = publicUrlData?.publicUrl || filePath

    // 2. Parse using Gemini AI
    const parsedData = await parseResumeWithGemini(buffer, file.type, file.name)

    // 3. Save to public.resumes table
    const { error: resumeDbError } = await supabase.from("resumes").insert({
      user_id: userId,
      file_path: filePath,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type,
      parsed_data: parsedData,
    })

    if (resumeDbError) {
      console.error("Resumes Table Insert Error:", resumeDbError)
    }

    // 4. Update public.profiles with extracted data and set has_onboarded = true
    const { profile, skills, workExperience, education, projects, certifications, links } = parsedData

    const profileUpdates: Record<string, any> = {
      has_onboarded: true,
      resume_url: resumeUrl,
      updated_at: new Date().toISOString(),
    }

    if (profile.fullName) profileUpdates.full_name = profile.fullName
    if (profile.phone) profileUpdates.phone = profile.phone
    if (profile.location) profileUpdates.location = profile.location
    if (profile.website) profileUpdates.website = profile.website
    if (profile.linkedin) profileUpdates.linkedin = profile.linkedin
    if (profile.github) profileUpdates.github = profile.github
    if (profile.professionalSummary) profileUpdates.professional_summary = profile.professionalSummary

    profileUpdates.skills = skills
    profileUpdates.work_experience = workExperience
    profileUpdates.education = education
    profileUpdates.projects = projects
    profileUpdates.certifications = certifications
    profileUpdates.links = links

    const { error: profileDbError } = await supabase
      .from("profiles")
      .update(profileUpdates)
      .eq("id", userId)

    if (profileDbError) {
      console.error("Profile Table Update Error:", profileDbError)
      return { success: false, error: `Failed to update profile: ${profileDbError.message}` }
    }

    revalidatePath("/dashboard", "layout")
    return { success: true, data: parsedData }
  } catch (error) {
    console.error("Error in uploadAndParseResumeAction:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "An unexpected error occurred while parsing resume.",
    }
  }
}

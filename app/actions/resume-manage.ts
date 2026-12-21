"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function deleteResumeAction(resumeId: string, filePath: string) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  if (!userId) {
    return { success: false, error: "Unauthorized" }
  }

  // Delete from storage
  if (filePath) {
    await supabase.storage.from("resumes").remove([filePath])
  }

  // Delete from resumes table
  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", resumeId)
    .eq("user_id", userId)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/dashboard/resume")
  revalidatePath("/dashboard", "layout")
  return { success: true }
}

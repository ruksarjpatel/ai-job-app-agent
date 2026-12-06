"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { FileTextIcon, Upload01Icon, Delete02Icon, CheckmarkCircle02Icon, AlertCircleIcon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { uploadAndParseResumeAction } from "@/app/actions/resume"
import { deleteResumeAction } from "@/app/actions/resume-manage"

export default function ResumePageClient({ initialResumes }: { initialResumes: any[] }) {
  const router = useRouter()
  const [resumes, setResumes] = React.useState(initialResumes)
  const [isUploading, setIsUploading] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null)

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setIsUploading(true)
      setErrorMessage(null)
      setSuccessMessage(null)

      const formData = new FormData()
      formData.append("resume", file)

      try {
        const res = await uploadAndParseResumeAction(formData)
        if (!res.success) {
          setErrorMessage(res.error || "Failed to upload.")
        } else {
          setSuccessMessage("Resume uploaded and parsed successfully!")
          router.refresh()
          setTimeout(() => setSuccessMessage(null), 3000)
        }
      } catch (err) {
        setErrorMessage("Upload failed.")
      } finally {
        setIsUploading(false)
        if (fileInputRef.current) fileInputRef.current.value = ""
      }
    }
  }

  const handleDelete = async (id: string, filePath: string) => {
    if (!confirm("Are you sure?")) return
    const res = await deleteResumeAction(id, filePath)
    if (res.success) {
      setResumes(resumes.filter((r: any) => r.id !== id))
      router.refresh()
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex items-center justify-between border-b pb-5">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <HugeiconsIcon icon={FileTextIcon} strokeWidth={2} className="size-6 text-primary" />
            Resume Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">Upload and manage your resumes.</p>
        </div>
        <input ref={fileInputRef} type="file" accept=".pdf,.docx,.doc,.txt" onChange={handleFileUpload} className="hidden" />
        <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="h-9 px-4 rounded-xl text-xs gap-2">
          {isUploading ? <Spinner className="size-3.5" /> : <HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="size-3.5" />}
          Upload New Resume
        </Button>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-3">
        {resumes.map((resume: any) => (
          <Card key={resume.id} className="rounded-2xl shadow-xs">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <HugeiconsIcon icon={FileTextIcon} strokeWidth={2} className="size-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold">{resume.file_name}</h3>
                  <p className="text-[11px] text-stone-500">
                    Uploaded {new Date(resume.created_at).toLocaleDateString()} • {(resume.file_size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
                    window.open(`${supabaseUrl}/storage/v1/object/public/resumes/${resume.file_path}`, "_blank")
                  }}
                  className="h-8 px-3 rounded-xl text-xs"
                >
                  View
                </Button>
                <Button variant="ghost" onClick={() => handleDelete(resume.id, resume.file_path)} className="h-8 w-8 p-0 rounded-xl text-stone-400 hover:text-red-600">
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {resumes.length === 0 && (
          <div className="text-center py-12 text-xs text-stone-400">No resumes uploaded yet.</div>
        )}
      </div>
    </div>
  )
}

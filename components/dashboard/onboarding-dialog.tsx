"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Upload01Icon,
  CheckmarkCircle02Icon,
  AlertCircleIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { uploadAndParseResumeAction } from "@/app/actions/resume"

type OnboardingDialogProps = {
  open: boolean
}

type StepStatus = "idle" | "loading" | "complete" | "error"

export function OnboardingDialog({ open }: OnboardingDialogProps) {
  const router = useRouter()
  const [file, setFile] = React.useState<File | null>(null)
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const [uploadStep, setUploadStep] = React.useState<StepStatus>("idle")
  const [parseStep, setParseStep] = React.useState<StepStatus>("idle")
  const [saveStep, setSaveStep] = React.useState<StepStatus>("idle")

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setErrorMessage(null)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
      setErrorMessage(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setErrorMessage("Please select a resume file to upload.")
      return
    }

    setIsProcessing(true)
    setErrorMessage(null)
    setUploadStep("loading")
    setParseStep("idle")
    setSaveStep("idle")

    const formData = new FormData()
    formData.append("resume", file)

    const parseTimer = setTimeout(() => {
      setUploadStep("complete")
      setParseStep("loading")
    }, 1200)

    const saveTimer = setTimeout(() => {
      setParseStep("complete")
      setSaveStep("loading")
    }, 3500)

    try {
      const result = await uploadAndParseResumeAction(formData)
      clearTimeout(parseTimer)
      clearTimeout(saveTimer)

      if (!result.success) {
        setUploadStep("error")
        setParseStep("error")
        setSaveStep("error")
        setErrorMessage(result.error || "Failed to process resume.")
        setIsProcessing(false)
        return
      }

      setUploadStep("complete")
      setParseStep("complete")
      setSaveStep("complete")

      setTimeout(() => {
        router.refresh()
        router.push("/dashboard/profile")
      }, 1000)
    } catch (err) {
      clearTimeout(parseTimer)
      clearTimeout(saveTimer)
      setUploadStep("error")
      setParseStep("error")
      setSaveStep("error")
      setErrorMessage(err instanceof Error ? err.message : "Processing failed.")
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false} className="sm:max-w-md p-6">
        <DialogHeader className="gap-2 text-left">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold">Welcome to JobBuddy AI</DialogTitle>
          <DialogDescription className="text-xs">
            Please upload your resume to continue using the dashboard. We will parse your skills,
            work history, and education automatically using Gemini AI.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="mt-3 space-y-4">
          {!isProcessing ? (
            <>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 p-6 text-center hover:border-primary cursor-pointer transition"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex size-12 items-center justify-center rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="size-5 text-stone-600 dark:text-stone-300" />
                </div>
                <p className="mt-3 text-xs font-semibold text-stone-800 dark:text-stone-200">
                  {file ? file.name : "Click to upload or drag & drop"}
                </p>
                <p className="mt-1 text-[11px] text-stone-500">
                  {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : "PDF, DOCX, or TXT (Max 10MB)"}
                </p>
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-400">
                  <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button type="submit" disabled={!file} className="w-full h-10 rounded-xl text-xs font-medium">
                Upload & Extract Resume
              </Button>
            </>
          ) : (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 p-4 space-y-3">
                <StepItem title="1. Uploading resume file" subtitle="Saving securely in Supabase Storage..." status={uploadStep} />
                <StepItem title="2. Parsing with Gemini AI" subtitle="Extracting profile, skills, & experience..." status={parseStep} />
                <StepItem title="3. Updating database" subtitle="Saving structured details into profile..." status={saveStep} />
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-400">
                  <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {uploadStep === "error" && (
                <Button type="button" variant="outline" onClick={() => setIsProcessing(false)} className="w-full h-9 text-xs">
                  Try Again
                </Button>
              )}
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}

function StepItem({ title, subtitle, status }: { title: string; subtitle: string; status: StepStatus }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
        {status === "loading" && <Spinner className="size-4 text-primary" />}
        {status === "complete" && <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-5 text-emerald-600 dark:text-emerald-400" />}
        {status === "error" && <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-5 text-red-500" />}
        {status === "idle" && <span className="size-2 rounded-full bg-stone-300 dark:bg-stone-700" />}
      </div>
      <div className="flex flex-col text-xs">
        <span className={status === "complete" ? "font-semibold text-emerald-800 dark:text-emerald-300" : status === "loading" ? "font-semibold text-stone-900 dark:text-stone-100" : "text-stone-500"}>
          {title}
        </span>
        <span className="text-[11px] text-stone-500">{subtitle}</span>
      </div>
    </div>
  )
}

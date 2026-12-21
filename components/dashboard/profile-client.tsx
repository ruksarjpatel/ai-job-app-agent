"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  UserIcon,
  File01Icon,
  SparklesIcon,
  Briefcase01Icon,
  GraduationScrollIcon,
  Folder01Icon,
  CheckmarkCircle02Icon,
  AlertCircleIcon,
  Add01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Spinner } from "@/components/ui/spinner"
import { updateProfileAction } from "@/app/actions/profile"
import {
  ProfileCompletenessCard,
  type ProfileSectionProgress,
} from "@/components/dashboard/profile-completeness-card"

interface WorkExperienceItem {
  company: string
  title: string
  duration: string
  responsibilities: string[]
}

interface EducationItem {
  institution: string
  degree: string
  year: string
  details?: string
}

interface ProjectItem {
  name: string
  description: string
  technologies?: string[]
  link?: string
}

interface SavedProfileSnapshot {
  full_name: string
  email: string
  phone: string
  location: string
  website: string
  linkedin: string
  github: string
  professional_summary: string
  skills: string[]
  work_experience: WorkExperienceItem[]
  education: EducationItem[]
  projects: ProjectItem[]
}

function buildSnapshot(source: any): SavedProfileSnapshot {
  return {
    full_name: source?.full_name || "",
    email: source?.email || "",
    phone: source?.phone || "",
    location: source?.location || "",
    website: source?.website || "",
    linkedin: source?.linkedin || "",
    github: source?.github || "",
    professional_summary: source?.professional_summary || "",
    skills: Array.isArray(source?.skills) ? source.skills : [],
    work_experience: Array.isArray(source?.work_experience) ? source.work_experience : [],
    education: Array.isArray(source?.education) ? source.education : [],
    projects: Array.isArray(source?.projects) ? source.projects : [],
  }
}

function isCompleteProject(proj: ProjectItem): boolean {
  return Boolean(proj.name?.trim() && proj.description?.trim())
}

function isCompleteExperience(exp: WorkExperienceItem): boolean {
  return Boolean(exp.title?.trim() && exp.company?.trim() && exp.duration?.trim())
}

function isCompleteEducation(edu: EducationItem): boolean {
  return Boolean(edu.degree?.trim() && edu.institution?.trim() && edu.year?.trim())
}

function computeCompleteness(snap: SavedProfileSnapshot): {
  overallPercentage: number
  sections: ProfileSectionProgress[]
} {
  // 1. Personal info: all 4 core fields required for 100%
  const personalFields = [snap.full_name, snap.email, snap.phone, snap.location]
  const personalFilled = personalFields.filter((v) => v && v.trim().length > 0).length
  const personalPct = (personalFilled / personalFields.length) * 100

  // 2. Summary & links: summary + at least one link (LinkedIn, GitHub, or Website)
  const hasSummary = Boolean(snap.professional_summary?.trim())
  const hasAnyLink = Boolean(
    snap.linkedin?.trim() || snap.github?.trim() || snap.website?.trim()
  )
  const summaryPct = ((Number(hasSummary) + Number(hasAnyLink)) / 2) * 100

  // 3. Skills: at least 5 skills for 100%
  const skillsPct = snap.skills.length >= 5 ? 100 : (snap.skills.length / 5) * 100

  // 4. Experience: every entry must have title, company, and duration
  const expPct =
    snap.work_experience.length > 0 && snap.work_experience.every(isCompleteExperience)
      ? 100
      : 0

  // 5. Education: every entry must have degree, institution, and year
  const eduPct =
    snap.education.length > 0 && snap.education.every(isCompleteEducation) ? 100 : 0

  // 6. Projects: every entry must have name and description
  const projPct =
    snap.projects.length > 0 && snap.projects.every(isCompleteProject) ? 100 : 0

  const sectionList: ProfileSectionProgress[] = [
    { id: "personal", label: "Personal info", percentage: personalPct },
    { id: "summary", label: "Summary & links", percentage: summaryPct },
    { id: "skills", label: "Skills", percentage: skillsPct },
    { id: "experience", label: "Experience", percentage: expPct },
    { id: "education", label: "Education", percentage: eduPct },
    { id: "projects", label: "Projects", percentage: projPct },
  ]

  const avg =
    sectionList.reduce((acc, item) => acc + item.percentage, 0) / sectionList.length

  return { overallPercentage: avg, sections: sectionList }
}

export default function ProfilePageClient({ initialProfile }: { initialProfile: any }) {
  const router = useRouter()
  const [isSaving, setIsSaving] = React.useState(false)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  // Only updates when changes are saved to Supabase
  const [savedProfile, setSavedProfile] = React.useState<SavedProfileSnapshot>(() =>
    buildSnapshot(initialProfile)
  )

  // Editable form state
  const [fullName, setFullName] = React.useState(savedProfile.full_name)
  const [email] = React.useState(savedProfile.email)
  const [phone, setPhone] = React.useState(savedProfile.phone)
  const [location, setLocation] = React.useState(savedProfile.location)
  const [website, setWebsite] = React.useState(savedProfile.website)
  const [linkedin, setLinkedin] = React.useState(savedProfile.linkedin)
  const [github, setGithub] = React.useState(savedProfile.github)
  const [summary, setSummary] = React.useState(savedProfile.professional_summary)

  const [skills, setSkills] = React.useState<string[]>(savedProfile.skills)
  const [newSkill, setNewSkill] = React.useState("")

  const [workExperience, setWorkExperience] = React.useState<WorkExperienceItem[]>(
    savedProfile.work_experience
  )
  const [education, setEducation] = React.useState<EducationItem[]>(savedProfile.education)
  const [projects, setProjects] = React.useState<ProjectItem[]>(savedProfile.projects)

  const { overallPercentage, sections } = React.useMemo(
    () => computeCompleteness(savedProfile),
    [savedProfile]
  )

  const handleAddSkill = () => {
    const trimmed = newSkill.trim()
    if (!trimmed) return
    if (!skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
    }
    setNewSkill("")
  }

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove))
  }

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setIsSaving(true)
    setSuccess(null)
    setError(null)

    const cleanedExperience = workExperience.filter(
      (exp) =>
        exp.title?.trim() ||
        exp.company?.trim() ||
        exp.duration?.trim() ||
        (exp.responsibilities || []).some((r) => r.trim().length > 0)
    )
    const cleanedEducation = education.filter(
      (edu) => edu.degree?.trim() || edu.institution?.trim() || edu.year?.trim()
    )
    const cleanedProjects = projects.filter(
      (proj) => proj.name?.trim() || proj.description?.trim() || proj.link?.trim()
    )

    const fd = new FormData()
    fd.append("full_name", fullName)
    fd.append("phone", phone)
    fd.append("location", location)
    fd.append("website", website)
    fd.append("linkedin", linkedin)
    fd.append("github", github)
    fd.append("professional_summary", summary)
    fd.append("skills_json", JSON.stringify(skills))
    fd.append("work_experience_json", JSON.stringify(cleanedExperience))
    fd.append("education_json", JSON.stringify(cleanedEducation))
    fd.append("projects_json", JSON.stringify(cleanedProjects))

    try {
      const res = await updateProfileAction(fd)
      if (!res.success) {
        setError(res.error || "Failed to save profile")
      } else {
        setWorkExperience(cleanedExperience)
        setEducation(cleanedEducation)
        setProjects(cleanedProjects)
        setSavedProfile({
          full_name: fullName,
          email,
          phone,
          location,
          website,
          linkedin,
          github,
          professional_summary: summary,
          skills,
          work_experience: cleanedExperience,
          education: cleanedEducation,
          projects: cleanedProjects,
        })
        setSuccess("Profile updated successfully!")
        router.refresh()
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/80 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-neutral-950 dark:text-neutral-50">
            <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-6 text-primary" />
            Profile & Resume Data
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Manage your extracted resume details for tailored AI job applications.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => handleSave()}
          disabled={isSaving}
          className="h-9 rounded-xl bg-primary px-5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90"
        >
          {isSaving && <Spinner className="mr-2 size-3.5" />}
          Save All Changes
        </Button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-400">
          <HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2-Column Layout: Left Completeness Card + Right Tabbed Editor */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_1fr]">
        <ProfileCompletenessCard
          overallPercentage={overallPercentage}
          sections={sections}
        />

        <form onSubmit={handleSave} className="min-w-0 space-y-6">
          <Tabs defaultValue="personal" className="w-full space-y-4">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-neutral-100 p-1.5 dark:bg-neutral-900">
              <TabsTrigger value="personal" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-3.5" />
                Personal
              </TabsTrigger>
              <TabsTrigger value="summary" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-3.5" />
                Summary & Links
              </TabsTrigger>
              <TabsTrigger value="skills" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-3.5" />
                Skills ({skills.length})
              </TabsTrigger>
              <TabsTrigger value="experience" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={2} className="size-3.5" />
                Experience ({workExperience.length})
              </TabsTrigger>
              <TabsTrigger value="education" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={GraduationScrollIcon} strokeWidth={2} className="size-3.5" />
                Education ({education.length})
              </TabsTrigger>
              <TabsTrigger value="projects" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium">
                <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} className="size-3.5" />
                Projects ({projects.length})
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Personal */}
            <TabsContent value="personal">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Personal Information</CardTitle>
                  <CardDescription className="text-xs">
                    Basic contact details extracted from your resume.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Full Name</Label>
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="h-9 rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Email</Label>
                    <Input
                      value={email}
                      disabled
                      className="h-9 rounded-xl bg-neutral-100 text-xs dark:bg-neutral-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Phone</Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-9 rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Location</Label>
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Mumbai, India"
                      className="h-9 rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 2: Summary & Links */}
            <TabsContent value="summary">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Professional Summary & Links</CardTitle>
                  <CardDescription className="text-xs">
                    Your career pitch and portfolio links.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Professional Summary</Label>
                    <Textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Write a brief overview of your experience and strengths..."
                      className="min-h-28 rounded-xl text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">LinkedIn URL</Label>
                      <Input
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        placeholder="https://linkedin.com..."
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">GitHub URL</Label>
                      <Input
                        value={github}
                        onChange={(e) => setGithub(e.target.value)}
                        placeholder="https://github.com..."
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Portfolio / Website</Label>
                      <Input
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yourwebsite.com"
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 3: Skills */}
            <TabsContent value="skills">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Skills</CardTitle>
                  <CardDescription className="text-xs">
                    Add or remove technical and core skills.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleAddSkill()
                        }
                      }}
                      placeholder="Add a skill (e.g., React, TypeScript, Next.js)"
                      className="h-9 rounded-xl text-xs"
                    />
                    <Button
                      type="button"
                      onClick={handleAddSkill}
                      className="h-9 shrink-0 rounded-xl bg-primary/15 px-4 text-xs font-semibold text-primary hover:bg-primary/25"
                    >
                      <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="mr-1.5 size-3.5" />
                      Add Skill
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="rounded-full p-0.5 hover:bg-primary/20"
                          aria-label={`Remove ${skill}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {skills.length === 0 && (
                      <p className="text-xs text-neutral-400">No skills added yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 4: Work Experience */}
            <TabsContent value="experience">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold">Work Experience</CardTitle>
                    <CardDescription className="text-xs">
                      Edit roles, companies, and responsibilities.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    onClick={() =>
                      setWorkExperience([
                        ...workExperience,
                        { company: "", title: "", duration: "", responsibilities: [] },
                      ])
                    }
                    className="h-8 rounded-xl bg-primary/15 px-3 text-xs font-semibold text-primary hover:bg-primary/25"
                  >
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="mr-1 size-3.5" />
                    Add Experience
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {workExperience.map((exp, idx) => (
                    <div key={idx} className="space-y-3 rounded-xl border border-neutral-200/80 p-4 dark:border-neutral-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">Role #{idx + 1}</span>
                        <Button
                          type="button"
                          onClick={() =>
                            setWorkExperience(workExperience.filter((_, i) => i !== idx))
                          }
                          className="h-7 rounded-lg bg-rose-500/10 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                        >
                          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="mr-1 size-3.5" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Input
                          value={exp.title}
                          onChange={(e) => {
                            const updated = [...workExperience]
                            updated[idx] = { ...exp, title: e.target.value }
                            setWorkExperience(updated)
                          }}
                          placeholder="Job Title"
                          className="h-9 rounded-xl text-xs"
                        />
                        <Input
                          value={exp.company}
                          onChange={(e) => {
                            const updated = [...workExperience]
                            updated[idx] = { ...exp, company: e.target.value }
                            setWorkExperience(updated)
                          }}
                          placeholder="Company"
                          className="h-9 rounded-xl text-xs"
                        />
                        <Input
                          value={exp.duration}
                          onChange={(e) => {
                            const updated = [...workExperience]
                            updated[idx] = { ...exp, duration: e.target.value }
                            setWorkExperience(updated)
                          }}
                          placeholder="e.g. Jan 2025 - Present"
                          className="h-9 rounded-xl text-xs"
                        />
                      </div>
                      <Textarea
                        value={(exp.responsibilities || []).join("\n")}
                        onChange={(e) => {
                          const updated = [...workExperience]
                          updated[idx] = {
                            ...exp,
                            responsibilities: e.target.value.split("\n"),
                          }
                          setWorkExperience(updated)
                        }}
                        placeholder="Key responsibilities (one per line)"
                        className="min-h-20 rounded-xl text-xs"
                      />
                    </div>
                  ))}
                  {workExperience.length === 0 && (
                    <p className="text-xs text-neutral-400">No work experience added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 5: Education */}
            <TabsContent value="education">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold">Education</CardTitle>
                    <CardDescription className="text-xs">
                      Degrees, universities, and graduation years.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    onClick={() =>
                      setEducation([
                        ...education,
                        { institution: "", degree: "", year: "", details: "" },
                      ])
                    }
                    className="h-8 rounded-xl bg-primary/15 px-3 text-xs font-semibold text-primary hover:bg-primary/25"
                  >
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="mr-1 size-3.5" />
                    Add Education
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {education.map((edu, idx) => (
                    <div key={idx} className="space-y-3 rounded-xl border border-neutral-200/80 p-4 dark:border-neutral-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">Education #{idx + 1}</span>
                        <Button
                          type="button"
                          onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                          className="h-7 rounded-lg bg-rose-500/10 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                        >
                          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="mr-1 size-3.5" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Input
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...education]
                            updated[idx] = { ...edu, degree: e.target.value }
                            setEducation(updated)
                          }}
                          placeholder="Degree (e.g. BCA)"
                          className="h-9 rounded-xl text-xs"
                        />
                        <Input
                          value={edu.institution}
                          onChange={(e) => {
                            const updated = [...education]
                            updated[idx] = { ...edu, institution: e.target.value }
                            setEducation(updated)
                          }}
                          placeholder="University / Institute"
                          className="h-9 rounded-xl text-xs"
                        />
                        <Input
                          value={edu.year}
                          onChange={(e) => {
                            const updated = [...education]
                            updated[idx] = { ...edu, year: e.target.value }
                            setEducation(updated)
                          }}
                          placeholder="Year (e.g. 2024)"
                          className="h-9 rounded-xl text-xs"
                        />
                      </div>
                    </div>
                  ))}
                  {education.length === 0 && (
                    <p className="text-xs text-neutral-400">No education records added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 6: Projects */}
            <TabsContent value="projects">
              <Card className="rounded-2xl shadow-2xs">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold">Projects</CardTitle>
                    <CardDescription className="text-xs">
                      Highlight key projects extracted from your resume.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    onClick={() =>
                      setProjects([
                        ...projects,
                        { name: "", description: "", link: "" },
                      ])
                    }
                    className="h-8 rounded-xl bg-primary/15 px-3 text-xs font-semibold text-primary hover:bg-primary/25"
                  >
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="mr-1 size-3.5" />
                    Add Project
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="space-y-3 rounded-xl border border-neutral-200/80 p-4 dark:border-neutral-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">Project #{idx + 1}</span>
                        <Button
                          type="button"
                          onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                          className="h-7 rounded-lg bg-rose-500/10 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                        >
                          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="mr-1 size-3.5" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          value={proj.name}
                          onChange={(e) => {
                            const updated = [...projects]
                            updated[idx] = { ...proj, name: e.target.value }
                            setProjects(updated)
                          }}
                          placeholder="Project Name"
                          className="h-9 rounded-xl text-xs"
                        />
                        <Input
                          value={proj.link || ""}
                          onChange={(e) => {
                            const updated = [...projects]
                            updated[idx] = { ...proj, link: e.target.value }
                            setProjects(updated)
                          }}
                          placeholder="Live / GitHub Link"
                          className="h-9 rounded-xl text-xs"
                        />
                      </div>
                      <Textarea
                        value={proj.description}
                        onChange={(e) => {
                          const updated = [...projects]
                          updated[idx] = { ...proj, description: e.target.value }
                          setProjects(updated)
                        }}
                        placeholder="Project description and tech stack"
                        className="min-h-20 rounded-xl text-xs"
                      />
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <p className="text-xs text-neutral-400">No projects added yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Bottom Solid Primary Save Button */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="h-10 rounded-xl bg-primary px-6 text-xs font-semibold text-white shadow-xs hover:bg-primary/90"
            >
              {isSaving && <Spinner className="mr-2 size-4" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
} 
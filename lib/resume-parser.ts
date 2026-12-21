import { GoogleGenAI } from "@google/genai"

export type WorkExperienceItem = {
  company: string
  title: string
  duration: string
  responsibilities: string[]
}

export type EducationItem = {
  institution: string
  degree: string
  year: string
  details?: string
}

export type ProjectItem = {
  name: string
  description?: string
  technologies?: string[]
  link?: string
}

export type CertificationItem = {
  name: string
  issuer?: string
  date?: string
}

export type ExtractedResumeProfile = {
  fullName?: string
  email?: string
  phone?: string
  location?: string
  website?: string
  linkedin?: string
  github?: string
  professionalSummary?: string
}

export type ExtractedResumeData = {
  profile: ExtractedResumeProfile
  skills: string[]
  workExperience: WorkExperienceItem[]
  education: EducationItem[]
  projects: ProjectItem[]
  certifications: CertificationItem[]
  links: string[]
}

const SYSTEM_PROMPT = `Extract resume info into valid JSON format:
{
  "profile": {
    "fullName": "Name", "email": "Email", "phone": "Phone", "location": "Location",
    "website": "URL", "linkedin": "URL", "github": "URL", "professionalSummary": "Summary"
  },
  "skills": ["Skill"],
  "workExperience": [{ "company": "Co", "title": "Role", "duration": "Dates", "responsibilities": ["Bullet 1"] }],
  "education": [{ "institution": "School", "degree": "Degree", "year": "Year", "details": "Notes" }],
  "projects": [{ "name": "Name", "description": "Desc", "technologies": ["Tech"], "link": "URL" }],
  "certifications": [{ "name": "Cert", "issuer": "Org", "date": "Date" }],
  "links": ["URL"]
}`

export async function parseResumeWithGemini(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<ExtractedResumeData> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.")
  }

  const ai = new GoogleGenAI({ apiKey })

  let effectiveMimeType = mimeType || "application/pdf"
  if (fileName.endsWith(".pdf")) effectiveMimeType = "application/pdf"
  else if (fileName.endsWith(".txt")) effectiveMimeType = "text/plain"
  else if (fileName.endsWith(".docx")) {
    effectiveMimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  }

  const base64Data = fileBuffer.toString("base64")
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen"]
  let rawText = ""
  let lastError: unknown = null

  for (const modelName of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: "user",
            parts: [
              { inlineData: { data: base64Data, mimeType: effectiveMimeType } },
              { text: SYSTEM_PROMPT },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      })

      if (response.text) {
        rawText = response.text
        break
      }
    } catch (err) {
      lastError = err
    }
  }

  if (!rawText) {
    throw new Error(
      `Failed to parse resume with Gemini AI: ${lastError instanceof Error ? lastError.message : "No output received"}`
    )
  }

  let cleaned = rawText.trim()
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "")
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "")
  }

  const parsed = JSON.parse(cleaned)

  return {
    profile: {
      fullName: parsed.profile?.fullName || "",
      email: parsed.profile?.email || "",
      phone: parsed.profile?.phone || "",
      location: parsed.profile?.location || "",
      website: parsed.profile?.website || "",
      linkedin: parsed.profile?.linkedin || "",
      github: parsed.profile?.github || "",
      professionalSummary: parsed.profile?.professionalSummary || "",
    },
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    workExperience: Array.isArray(parsed.workExperience)
      ? parsed.workExperience.map((w: Partial<WorkExperienceItem>) => ({
          company: w.company || "Company",
          title: w.title || "Role",
          duration: w.duration || "",
          responsibilities: Array.isArray(w.responsibilities) ? w.responsibilities : [],
        }))
      : [],
    education: Array.isArray(parsed.education)
      ? parsed.education.map((e: Partial<EducationItem>) => ({
          institution: e.institution || "",
          degree: e.degree || "",
          year: e.year || "",
          details: e.details || "",
        }))
      : [],
    projects: Array.isArray(parsed.projects)
      ? parsed.projects.map((p: Partial<ProjectItem>) => ({
          name: p.name || "",
          description: p.description || "",
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          link: p.link || "",
        }))
      : [],
    certifications: Array.isArray(parsed.certifications)
      ? parsed.certifications.map((c: Partial<CertificationItem>) => ({
          name: c.name || "",
          issuer: c.issuer || "",
          date: c.date || "",
        }))
      : [],
    links: Array.isArray(parsed.links) ? parsed.links : [],
  }
}
